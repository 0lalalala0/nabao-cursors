// All changes are scoped to the UI action. The verifier uses newly generated,
// process-local names only and never installs or activates a system cursor.
#import <dlfcn.h>
#import "PointerKit.h"
@implementation NBShape
+ (instancetype)decode:(NSDictionary*)source {
 NBShape *p=[NBShape new];
 p.size=CGSizeMake([source[@"PointsWide"] doubleValue],[source[@"PointsHigh"] doubleValue]);
 p.point=CGPointMake([source[@"HotSpotX"] doubleValue],[source[@"HotSpotY"] doubleValue]);
 p.frames=[source[@"FrameCount"] unsignedIntegerValue];p.duration=[source[@"FrameDuration"] doubleValue];
 if(p.frames>24||p.frames<1||p.size.width<1||p.size.width>96||p.size.height!=p.size.width||p.point.x<0||p.point.y<0||p.point.x>=p.size.width||p.point.y>=p.size.height)return nil;
 NSMutableArray *arr=[NSMutableArray array];
 for(NSData *png in source[@"Representations"]){
  NSBitmapImageRep *map=[[NSBitmapImageRep alloc] initWithData:png];
  if(!map.CGImage||map.pixelsWide!=p.size.width*(1+arr.count)||map.pixelsHigh!=p.frames*map.pixelsWide)return nil;
  [arr addObject:(__bridge id)map.CGImage];
 }
 if(arr.count!=2)return nil;
 p.images=[arr copy];
 return p;
}
- (BOOL)compatible:(NBShape *)other {
 return other&&CGSizeEqualToSize(self.size,other.size)&&CGPointEqualToPoint(self.point,other.point)&&self.frames==other.frames&&(self.frames==1||fabs(self.duration-other.duration)<0.001);
}
- (NSCursor*)cursorForFrame:(NSUInteger)index {
 NSImage *img=[[NSImage alloc]initWithSize:self.size];
 for(id item in self.images) {
   CGImageRef all=(__bridge CGImageRef)item;
   NSUInteger width=CGImageGetWidth(all),height=CGImageGetHeight(all)/self.frames;
   CGImageRef slice=CGImageCreateWithImageInRect(all,CGRectMake(0,height*(index%self.frames),width,height));
   if(!slice) return nil;
   NSBitmapImageRep *rep=[[NSBitmapImageRep alloc]initWithCGImage:slice];CGImageRelease(slice);
   rep.size=self.size;[img addRepresentation:rep];
 }
 return [[NSCursor alloc]initWithImage:img hotSpot:self.point];
}
@end
NSDictionary<NSString*,NBShape*> *ReadTheme(NSString *tone,NSInteger scale) {
 NSURL *file=[NSBundle.mainBundle URLForResource:[NSString stringWithFormat:@"%@-%ld",tone,(long)scale] withExtension:@"plist"];
 if(!file)return nil;
 NSDictionary *source=[NSDictionary dictionaryWithContentsOfURL:file];
 NSMutableDictionary *shapes=[NSMutableDictionary dictionary];
 for(NSString *key in source[@"Cursors"]){
   NBShape *p=[NBShape decode:source[@"Cursors"][key]];
   if(!p||p.size.width!=scale||(![key hasPrefix:@"com.apple.cursor."]&&![key hasPrefix:@"com.apple.coregraphics."]))return nil;
   shapes[key]=p;
 }
 if(shapes.count!=43||!shapes[NBMainArrow]||!shapes[NBNewArrow])return nil;
 return shapes;
}
typedef int (*NBConnection)(void);
typedef int (*NBPut)(int,const char*,bool,bool,CGSize,CGPoint,NSUInteger,CGFloat,CFArrayRef,int*);
typedef int (*NBRead)(int,const char*,CGSize*,CGPoint*,NSUInteger*,CGFloat*,CFArrayRef*);
typedef int (*NBCoreRead)(int,int,CFArrayRef*,CGSize*,CGPoint*,NSUInteger*,CGFloat*);
typedef int (*NBForget)(int,const char*,bool);
@implementation NBSession {
 NBConnection getPort;NBPut put;NBRead readImages;NBCoreRead readCore;NBForget forget;
 int port; BOOL test;
 NSMutableDictionary<NSString*,NBShape*> *prior,*ours;
 NSMutableSet<NSString*> *alreadyNamed;
 NSString *label;
}
- (instancetype)initForTest:(BOOL)unit {
 if((self=[super init])) {
   test=unit;
   label=unit?[NSString stringWithFormat:@"local.nabao.test.%@.",NSUUID.UUID.UUIDString]:@"";
   prior=[NSMutableDictionary dictionary]; ours=[NSMutableDictionary dictionary];alreadyNamed=[NSMutableSet set];
   getPort=dlsym(RTLD_DEFAULT,"CGSMainConnectionID");
   put=dlsym(RTLD_DEFAULT,"CGSRegisterCursorWithImages");
   readImages=dlsym(RTLD_DEFAULT,"CGSCopyRegisteredCursorImages");
   readCore=dlsym(RTLD_DEFAULT,"CoreCursorCopyImages");
   forget=dlsym(RTLD_DEFAULT,"CGSRemoveRegisteredCursor");
   if(getPort)port=getPort();
 }
 return self;
}
- (BOOL)available {return port&&put&&readImages&&readCore&&forget;}
- (NSUInteger)count {return ours.count;}
- (NBShape*)read:(NSString*)key coreFallback:(BOOL)fallback {
 if(!self.available)return nil;
 CFArrayRef data=NULL; CGSize size=CGSizeZero; CGPoint hp=CGPointZero;NSUInteger frames=0;CGFloat duration=0;
 NSString *name=[label stringByAppendingString:key];
 int rc=readImages(port,name.UTF8String,&size,&hp,&frames,&duration,&data);
 if(rc==0&&data&&CFArrayGetCount(data)){
   if(fallback)[alreadyNamed addObject:key];
 }else if(fallback&&!test&&[key hasPrefix:@"com.apple.cursor."]){
   if(data){CFRelease(data);data=NULL;}
   rc=readCore(port,key.pathExtension.intValue,&data,&size,&hp,&frames,&duration);
 }
 NSArray *arr=CFBridgingRelease(data);
 if(rc||!arr.count||!frames||!size.width||!size.height)return nil;
 NBShape *p=[NBShape new];p.size=size;p.point=hp;p.frames=frames;p.duration=duration;p.images=arr;
 return p;
}
- (BOOL)write:(NBShape*)p named:(NSString*)key {
 if(!self.available||!p||p.frames>24||!p.images.count)return NO;
 int seed=0;
 NSString *name=[label stringByAppendingString:key];
 if(test&&![name hasPrefix:@"local.nabao.test."])return NO;
 return put(port,name.UTF8String,!test,!test,p.size,p.point,p.frames,p.duration,(__bridge CFArrayRef)p.images,&seed)==0;
}
- (BOOL)enable:(NSDictionary<NSString*,NBShape*>*)shapes onlyArrow:(BOOL)primary {
 if(!self.available||!shapes[NBMainArrow])return NO;
 if(ours.count&&![self restore])return NO;
 _skipped=0;
 [alreadyNamed removeAllObjects];[prior removeAllObjects];
 NSMutableArray *keys=[NSMutableArray array];
 for(NSString *k in [shapes.allKeys sortedArrayUsingSelector:@selector(compare:)]){
   if(primary&&![k hasPrefix:@"com.apple.coregraphics.Arrow"])continue;
   NBShape *old=[self read:k coreFallback:YES];
   if(!old||old.frames>24){_skipped++; continue;}
   prior[k]=old;
   [keys addObject:k];
 }
 if(!prior[NBMainArrow]&&!prior[NBNewArrow])return NO;
 for(NSString *k in keys){
   NBShape *p=shapes[k];
   if(![self write:p named:k]){_skipped++;continue;}
   ours[k]=p;
   NBShape *v=[self read:k coreFallback:NO];
   if(![p compatible:v]){
     if(![self undo:k force:YES]){[self restore];return NO;}
     _skipped++;
   }
 }
 NSString *required=prior[NBNewArrow]?NBNewArrow:NBMainArrow;
 if(!ours[required]){[self restore];return NO;}
 return YES;
}
- (BOOL)undo:(NSString *)key force:(BOOL)force {
 NBShape *previous=prior[key], *custom=ours[key];
 if(!previous||!custom)return NO;
 NBShape *live=[self read:key coreFallback:NO];
 // Another theme or an OS reset can supersede a role while the app is running.
 if(!force&&live&&![custom compatible:live]){
   [ours removeObjectForKey:key];[prior removeObjectForKey:key];return YES;
 }
 BOOL ok=NO;
 if(![alreadyNamed containsObject:key]&&[key hasPrefix:@"com.apple.cursor."]){
   NSString *name=[label stringByAppendingString:key];
   int rc=forget(port,name.UTF8String,!test);
   NBShape *back=[self read:key coreFallback:YES];
   ok=rc==0&&[back compatible:previous];
 }
 if(!ok&&[self write:previous named:key])ok=[previous compatible:[self read:key coreFallback:NO]];
 if(ok){[ours removeObjectForKey:key];[prior removeObjectForKey:key];}
 return ok;
}
- (BOOL)restore {
 for(NSString *key in [ours.allKeys copy])[self undo:key force:NO];
 if(!ours.count){[alreadyNamed removeAllObjects];[prior removeAllObjects];}
 return !ours.count;
}
- (int)check {
 if(!test||!self.available)return 1;
 NSDictionary *base=ReadTheme(@"Mint",32);
 if(!base)return 2;
 int failures=0,count=0,reg=0;
 for(NSString *key in base){
  if(![self write:base[key] named:key])failures++;
 }
 for(NSString *color in @[@"Rose",@"Mint"])for(NSNumber *n in @[@32,@40,@48])@autoreleasepool{
  NSDictionary *theme=ReadTheme(color,n.integerValue);if(!theme){failures++;continue;}
  for(NSString *key in theme){
    NBShape *s=theme[key];for(NSUInteger f=0;f<s.frames;f++){
     NSCursor *c=[s cursorForFrame:f];
     if(!c||!NSEqualSizes(s.size,c.image.size)||!NSEqualPoints(c.hotSpot,s.point))failures++;
     count++;
    }
  }
  BOOL ok=[self enable:theme onlyArrow:NO];
  NSUInteger entries=self.count;reg+=entries;BOOL back=[self restore];
  if(!ok||!back||entries!=theme.count)failures++;
  for(NSString *k in base)if(![base[k] compatible:[self read:k coreFallback:NO]])failures++;
  fprintf(stdout,"%s %d pt — local names %lu/%lu, skipped %lu, restore %s\n",color.UTF8String,n.intValue,(unsigned long)entries,(unsigned long)theme.count,(unsigned long)self.skipped,back?"OK":"FAIL");
 }
 if(![self enable:ReadTheme(@"Rose",48) onlyArrow:YES]||self.count!=3||![self restore])failures++;
 for(NSString *key in base){
  NSString *name=[label stringByAppendingString:key]; if(forget(port,name.UTF8String,false)!=0)failures++;
 }
 fprintf(stdout,"Local image/hotspot checks %d. Temporary names registered %d. Failures %d. No system changes.\n",count,reg,failures);
 return failures?3:0;
}
@end
