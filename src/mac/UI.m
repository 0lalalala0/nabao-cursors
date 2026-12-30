#import "PointerKit.inc"
#import "Login.inc"
static NSColor *Hex(unsigned c){
 return [NSColor colorWithSRGBRed:((c>>16)&255)/255.0 green:((c>>8)&255)/255.0 blue:(c&255)/255.0 alpha:1.0];
}
static void Fill(NSRect b, CGFloat r, NSColor *color) {
 [color setFill]; [[NSBezierPath bezierPathWithRoundedRect:b xRadius:r yRadius:r]fill];
}
static NSFont* Font(CGFloat s,NSFontWeight weight) {
 return [NSFont systemFontOfSize:s weight:weight];
}
static void Write(NSString *value,NSRect b,CGFloat sz,NSFontWeight weight,NSColor *color,NSTextAlignment align){
 NSMutableParagraphStyle *para=[NSMutableParagraphStyle new];para.alignment=align;
 para.lineBreakMode=NSLineBreakByWordWrapping;
 [value drawInRect:b withAttributes:@{NSFontAttributeName:Font(sz,weight),NSForegroundColorAttributeName:color,NSParagraphStyleAttributeName:para}];
}
static NSImage *ResourceImage(NSString *key){
 NSURL *file=[NSBundle.mainBundle URLForResource:key withExtension:@"png"];
 return file?[[NSImage alloc]initWithContentsOfURL:file]:nil;
}
static void DrawImage(NSImage *a,NSRect r){
 [NSGraphicsContext currentContext].imageInterpolation=NSImageInterpolationHigh;
 [a drawInRect:r fromRect:NSZeroRect operation:NSCompositingOperationSourceOver fraction:1 respectFlipped:YES hints:nil];
}
static void Glint(CGFloat x,CGFloat y,CGFloat w,NSColor*color){
 NSBezierPath *p=[NSBezierPath bezierPath];
 [p moveToPoint:NSMakePoint(x,y-w)];
 [p curveToPoint:NSMakePoint(x+w*.82,y) controlPoint1:NSMakePoint(x+1,y-.23*w) controlPoint2:NSMakePoint(x+.19*w,y-.8)];
 [p curveToPoint:NSMakePoint(x,y+w) controlPoint1:NSMakePoint(x+.2*w,y+1) controlPoint2:NSMakePoint(x+1,y+.21*w)];
 [p curveToPoint:NSMakePoint(x-.82*w,y) controlPoint1:NSMakePoint(x-1,y+.21*w) controlPoint2:NSMakePoint(x-.21*w,y+1)];
 [p curveToPoint:NSMakePoint(x,y-w) controlPoint1:NSMakePoint(x-.21*w,y-1) controlPoint2:NSMakePoint(x-1,y-.22*w)];
 [p closePath];[color setFill];[p fill];
}
static NSString *roleKey(NSInteger i){
 return @[NBMainArrow,@"com.apple.cursor.13",@"com.apple.cursor.40",@"com.apple.cursor.3",@"com.apple.cursor.4"][i];
}
static NSString *role(NSInteger i){
 return @[@"Arrow",@"Hand",@"Help",@"No",@"AppStarting"][i];
}
static NSString *caption(NSInteger i){
 return @[@"正常选择",@"悬停链接",@"查看帮助",@"不可操作",@"后台运行"][i];
}
static NSString *assetKey(NSString *tone,NSInteger i,NSInteger frame) {
 return [NSString stringWithFormat:@"%@-%@-%ld",tone,role(i),i==4?(long)(frame%12):0];
}
@interface NBButton : NSButton
@property BOOL main;
@property BOOL mint;
@property BOOL dark;
@property BOOL chosen;
@property (strong) NSImage* thumb;
@property BOOL nightButton;
@end
@implementation NBButton
- (BOOL)isFlipped{return YES;}
- (BOOL)acceptsFirstResponder{return YES;}
- (void)drawRect:(NSRect)dirty{
 NSRect b=self.bounds;BOOL down=self.cell.isHighlighted;
 if(self.thumb){
  if(self.chosen||down)Fill(NSInsetRect(b,1,1),14,[NSColor.whiteColor colorWithAlphaComponent:self.dark?.18:.93]);
  DrawImage(self.thumb,NSMakeRect(6,6,b.size.width-12,b.size.height-12));
  return;
 }
 if(self.nightButton){
  Fill(b,b.size.height/2.0,[NSColor.whiteColor colorWithAlphaComponent:self.dark?.19:.91]);
  NSRect disk=NSInsetRect(b,7.8,7.8);
  NSColor *color=self.dark?NSColor.whiteColor:Hex(0x465765);[color setStroke];[color setFill];
  NSBezierPath *edge=[NSBezierPath bezierPathWithOvalInRect:disk];edge.lineWidth=1.42;[edge stroke];
  [NSGraphicsContext saveGraphicsState];[edge addClip];NSRectFill(NSMakeRect(0,0,b.size.width/2,b.size.height));[NSGraphicsContext restoreGraphicsState];return;
 }
 NSColor *bg=self.main?(self.mint?Hex(0x147674):Hex(0xBB4569)):Hex(0xF3F2F4);
 if(down)bg=[bg blendedColorWithFraction:.12 ofColor:NSColor.blackColor];
 if(!self.isEnabled)bg=Hex(0xF5F4F5);
 Fill(b,11,bg);
 NSColor *txt=!self.enabled?Hex(0xA3A1A5):self.main?NSColor.whiteColor:Hex(0x484052);
 Write(self.title,NSMakeRect(0,(b.size.height-20)/2,b.size.width,22),14,NSFontWeightSemibold,txt,NSTextAlignmentCenter);
}
@end
@interface NBPreview : NSView
@property BOOL mint;
@property BOOL dark;
@property (strong) NSImage *rabbit;
@property (strong) NSArray<NSCursor*> *pointers;
@property NSInteger frameIndex;
@property NSInteger roleIndex;
@property (copy) void (^advance)(void);
@end
@implementation NBPreview
- (BOOL)isFlipped{return YES;}
- (void)resetCursorRects{
 [super resetCursorRects];if(!self.pointers.count)return;
 [self addCursorRect:self.bounds cursor:self.pointers[self.frameIndex%self.pointers.count]];
}
- (BOOL)mouseDownCanMoveWindow{return NO;}
- (void)mouseDown:(NSEvent*)e {if(self.advance)self.advance();}
- (void)drawRect:(NSRect)dirty{
 NSColor *shine=[NSColor.whiteColor colorWithAlphaComponent:self.dark?.57:.94];
 Glint(269,61,11,shine);Glint(283,47,4,shine);Glint(41,186,8,shine);
 [NSGraphicsContext saveGraphicsState]; NSShadow *shadow=[NSShadow new];
 shadow.shadowBlurRadius=12;shadow.shadowOffset=NSMakeSize(1,-6);
 shadow.shadowColor=[(self.dark?NSColor.blackColor:self.mint?Hex(0x247A71):Hex(0xA54D68))colorWithAlphaComponent:self.dark?.24:.17];[shadow set];
 DrawImage(self.rabbit,NSMakeRect(57,25,218,218));[NSGraphicsContext restoreGraphicsState];
 Write(caption(self.roleIndex),NSMakeRect(0,270,332,28),18,NSFontWeightSemibold,self.dark?Hex(0xFFFCFD):Hex(0x362D3A),NSTextAlignmentCenter);
 Write(@"把鼠标移到这里试用，点一下换表情",NSMakeRect(0,301,332,30),12,NSFontWeightRegular,self.dark?Hex(0xC9D8DE):(self.mint?Hex(0x466864):Hex(0x805364)),NSTextAlignmentCenter);
}
@end
@interface NBBoard : NSView
@property BOOL mint;
@property BOOL dark;
@property BOOL active;
@property (copy) NSString *detail;
@property (copy) NSString *status;
@end
@implementation NBBoard
- (BOOL)isFlipped{return YES;}
- (void)drawRect:(NSRect)dirty{
 [NSColor.whiteColor setFill];NSRectFill(self.bounds);
 NSRect field=NSMakeRect(0,0,332,self.bounds.size.height);
 NSColor *top=self.dark?Hex(0x344957):self.mint?Hex(0xEFFCF8):Hex(0xFFF1F1);
 NSColor *btm=self.dark?Hex(0x1E313D):self.mint?Hex(0xC2EEE6):Hex(0xFFD6E2);
 [[[NSGradient alloc]initWithStartingColor:top endingColor:btm] drawInRect:field angle:90];
 NSColor *ink=Hex(0x302C37);
 Write(@"娜宝指针",NSMakeRect(363,41,184,40),26,NSFontWeightSemibold,ink,NSTextAlignmentLeft);
 CGFloat statusWidth=MAX(72,MIN(120,[self.status sizeWithAttributes:@{NSFontAttributeName:Font(12,NSFontWeightMedium)}].width+24));
 Fill(NSMakeRect(657-statusWidth,47,statusWidth,26),13,self.active?Hex(0xD6F4EB):Hex(0xF3F1F4));
 Write(self.status,NSMakeRect(657-statusWidth,51,statusWidth,20),12,NSFontWeightMedium,self.active?Hex(0x116655):Hex(0x675F70),NSTextAlignmentCenter);
 NSArray *labels=@[@"箭头颜色",@"指针大小",@"使用范围"];
 for(NSInteger i=0;i<3;i++)Write(labels[i],NSMakeRect(364,102+i*81,284,20),13,NSFontWeightMedium,Hex(0x655D6D),NSTextAlignmentLeft);
 Write(self.detail,NSMakeRect(364,361,296,37),12.0,NSFontWeightRegular,Hex(0x655E6F),NSTextAlignmentLeft);
}
@end

@interface NBApp : NSObject <NSApplicationDelegate,NSWindowDelegate>
@property (strong) NSWindow *window;
@property (strong) NBBoard *board;
@property (strong) NBPreview *pad;
@property (strong) NBButton *bgButton,*restoreButton,*applyButton;
@property (strong) NSSegmentedControl *paint,*size,*scope;
@property (strong) NSArray<NBButton*> *options;
@property (strong) NSArray<NSImage*> *frames;
@property (strong) NSTimer *timer;
@property (strong) NBSession *session;
@property (strong) NSDictionary<NSString*,NBShape*> *shapes;
@property NSInteger choice;
@property BOOL dark;
@property (copy) NSString *applied;
@property BOOL testing;
@property BOOL quietStart;
@property (strong) NSButton *loginBox;
@end
@implementation NBApp
- (NBButton*)button:(NSString*)title rect:(NSRect)b action:(SEL)a{
 NBButton *n=[[NBButton alloc]initWithFrame:b]; n.bordered=NO;n.title=title;n.target=self;n.action=a;
 [n setButtonType:NSButtonTypeMomentaryChange];n.focusRingType=NSFocusRingTypeExterior;
 [n setAccessibilityLabel:title];[self.board addSubview:n];return n;
}
- (NSSegmentedControl*)selector:(NSArray*)items index:(NSInteger)index row:(NSInteger)row{
 NSSegmentedControl *s=[NSSegmentedControl segmentedControlWithLabels:items trackingMode:NSSegmentSwitchTrackingSelectOne target:self action:@selector(changed:)];
 s.segmentStyle=NSSegmentStyleRounded; s.controlSize=NSControlSizeLarge;
 s.frame=NSMakeRect(360,124+row*81,301,38);s.segmentDistribution=NSSegmentDistributionFillEqually;
 s.selectedSegment=index;
 [s setAccessibilityLabel:@[@"箭头颜色",@"指针大小",@"使用范围"][row]];
 [self.board addSubview:s];return s;
}
- (void)makeWindow{
 self.session=[[NBSession alloc]initForTest:self.testing];
 self.window=[[NSWindow alloc]initWithContentRect:NSMakeRect(0,0,690,474) styleMask:NSWindowStyleMaskTitled|NSWindowStyleMaskClosable|NSWindowStyleMaskMiniaturizable|NSWindowStyleMaskFullSizeContentView backing:NSBackingStoreBuffered defer:NO];
 self.window.title=@"娜宝指针";
 self.window.titleVisibility=NSWindowTitleHidden;
 self.window.titlebarAppearsTransparent=YES;
 self.window.releasedWhenClosed=NO;
 self.window.appearance=[NSAppearance appearanceNamed:NSAppearanceNameAqua];
 self.window.movableByWindowBackground=YES;
 self.window.delegate=self;
 self.board=[[NBBoard alloc]initWithFrame:NSMakeRect(0,0,690,474)];
 self.window.contentView=self.board;
 self.pad=[[NBPreview alloc]initWithFrame:NSMakeRect(0,38,332,334)];
 [self.board addSubview:self.pad];
 __weak NBApp *weak=self;
 self.pad.advance=^{NBApp *me=weak;me.choice=(me.choice+1)%5;[me pose];};
 self.bgButton=[self button:@"切换预览底色" rect:NSMakeRect(284,41,31,31) action:@selector(toggleLight:)];
 self.bgButton.nightButton=YES;self.bgButton.toolTip=@"切换深色和浅色背景";
 NSMutableArray *a=[NSMutableArray array];
 for(NSInteger i=0;i<5;i++){
  NBButton *b=[self button:caption(i) rect:NSMakeRect(22+58*i,388,56,56) action:@selector(selectPose:)];
  b.toolTip=caption(i);b.tag=i;[a addObject:b];
 }
 self.options=a;
 self.paint=[self selector:@[@"樱花粉",@"薄荷青"] index:0 row:0];
 self.size=[self selector:@[@"小 · 32",@"中 · 40",@"大 · 48"] index:1 row:1];
 self.scope=[self selector:@[@"整套指针",@"只换箭头"] index:0 row:2];
 self.restoreButton=[self button:@"恢复原指针" rect:NSMakeRect(363,400,126,42) action:@selector(undo:)];
 self.applyButton=[self button:@"应用到 Mac" rect:NSMakeRect(498,400,160,42) action:@selector(apply:)];
 self.applyButton.main=YES;
 self.loginBox=[NSButton checkboxWithTitle:@"登录时自动应用上次的指针" target:self action:@selector(toggleLogin:)];
 self.loginBox.frame=NSMakeRect(361,334,300,23);
 self.loginBox.font=Font(12.5,NSFontWeightRegular);
 self.loginBox.toolTip=@"登录到这台 Mac 时在后台启动，自动应用上次确认的配色、大小和范围。";
 self.loginBox.enabled=NO;
 if(@available(macOS 13.0,*)){self.loginBox.enabled=YES;}
 else {self.loginBox.title=@"自动登录启动需要 macOS 13 或更高版本";}
 self.loginBox.state=(!self.testing && NBLoginOn())?NSControlStateValueOn:NSControlStateValueOff;
 [self.board addSubview:self.loginBox];
 if(!self.testing){
  NSDictionary *last=[NSUserDefaults.standardUserDefaults dictionaryForKey:@"LastApplied"];
  if(last){
   self.paint.selectedSegment=[last[@"tone"] isEqual:@"Mint"]?1:0;
   NSInteger size=[last[@"size"] integerValue];
   self.size.selectedSegment=size==32?0:size==48?2:1;
   self.scope.selectedSegment=[last[@"arrowOnly"] boolValue]?1:0;
  }
 }
 [self changed:nil];[self.window center];
}
- (void)toggleLight:(id)sender{
 self.dark=!self.dark;
 self.board.dark=self.bgButton.dark=self.pad.dark=self.dark;
 [self.board setNeedsDisplay:YES];[self.bgButton setNeedsDisplay:YES];[self.pad setNeedsDisplay:YES];
 for(NBButton *b in self.options){b.dark=self.dark;[b setNeedsDisplay:YES];}
}
- (void)selectPose:(NBButton*)sender{self.choice=sender.tag;[self pose];}
- (NSString*)tone{return self.paint.selectedSegment==1?@"Mint":@"Rose";}
- (NSInteger)pt{return 32+(self.size.selectedSegment*8);}
- (NSString*)configuration{
 return [NSString stringWithFormat:@"%@ · %ld · %@",self.paint.selectedSegment?@"青":@"粉",(long)self.pt,self.scope.selectedSegment?@"箭头":@"整套"];
}
- (void)changed:(id)sender{
 self.board.mint=self.pad.mint=self.applyButton.mint=self.paint.selectedSegment==1;
 self.shapes=ReadTheme(self.tone,self.pt);
 for(NBButton *b in self.options){b.thumb=ResourceImage(assetKey(self.tone,b.tag,0));[b setNeedsDisplay:YES];}
 [self pose];[self displayState:nil];
}
- (void)pose{
 [self.timer invalidate];self.timer=nil;
 self.pad.roleIndex=self.choice;self.pad.frameIndex=0;
 NSMutableArray *images=[NSMutableArray array],*cursors=[NSMutableArray array];
 NBShape *s=self.shapes[roleKey(self.choice)];
 for(NSInteger i=0;i<s.frames;i++){
   NSImage *img=ResourceImage(assetKey(self.tone,self.choice,i));if(img)[images addObject:img];
   NSCursor *cursor=[s cursorForFrame:i];if(cursor)[cursors addObject:cursor];
 }
 self.frames=images;self.pad.pointers=cursors;self.pad.rabbit=images.firstObject;
 [self.pad setNeedsDisplay:YES];[self.window invalidateCursorRectsForView:self.pad];
 for(NBButton *b in self.options){b.chosen=(b.tag==self.choice);[b setAccessibilityValue:@(b.chosen)];[b setNeedsDisplay:YES];}
 if(images.count>1&&!self.testing){
  __weak NBApp *weak=self;
  self.timer=[NSTimer scheduledTimerWithTimeInterval:s.duration repeats:YES block:^(NSTimer *timer) {
    NBApp *m=weak;if(!m||!m.window.isVisible||m.window.isMiniaturized||!(m.window.occlusionState&NSWindowOcclusionStateVisible))return;
    m.pad.frameIndex=(m.pad.frameIndex+1)%m.frames.count;m.pad.rabbit=m.frames[m.pad.frameIndex];
    [m.pad setNeedsDisplay:YES];[m.window invalidateCursorRectsForView:m.pad];
  }];
 }
}
- (void)displayState:(NSString*)notice{
 BOOL active=self.session.count>0;
 BOOL saved=active&&[self.applied isEqualToString:self.configuration];
 self.board.active=active;
 self.board.status=active?(saved?@"已应用":@"预览改动"):@"仅预览";
 NSString *note=self.scope.selectedSegment?@"只换普通箭头。选字和链接等沿用原来的指针。":@"点「应用到 Mac」后生效，正常退出时恢复原指针。";
 if(active)note=saved?(self.loginBox.state==NSControlStateValueOn?@"关闭窗口会保留指针。按 ⌘Q 退出并恢复原指针。":@"关闭窗口或退出应用即可恢复原指针。"):[NSString stringWithFormat:@"当前使用 %@。点应用后切换。",self.applied?:@"上一套"];
 if(!self.session.available)note=@"当前系统无法替换指针，仍可在左侧预览。";
 if(!self.shapes)note=@"素材不完整，请从原压缩包重新解压。";
 self.board.detail=notice?:note;
 self.restoreButton.enabled=active;
 self.applyButton.enabled=self.shapes&&self.session.available&&!saved;
 self.applyButton.title=saved?@"正在使用":@"应用到 Mac";
 [self.board setNeedsDisplay:YES];[self.applyButton setNeedsDisplay:YES];[self.restoreButton setNeedsDisplay:YES];
}
- (void)apply:(id)sender{
 if(self.testing||!self.shapes||!self.session.available)return;
 BOOL ok=[self.session enable:self.shapes onlyArrow:self.scope.selectedSegment==1];
 self.applied=ok?self.configuration:nil;
 if(ok){
  [NSUserDefaults.standardUserDefaults setObject:@{@"tone":self.tone,@"size":@(self.pt),@"arrowOnly":@(self.scope.selectedSegment==1)} forKey:@"LastApplied"];
 }
 NSString *message=nil;
 if(!ok)message=self.session.count?@"部分指针未恢复，请点「恢复原指针」重试。":@"未能应用。请退出其他指针工具后重试。";
 else if(self.session.skipped)message=[NSString stringWithFormat:@"已应用，有 %lu 项沿用系统原样。退出应用时恢复。",(unsigned long)self.session.skipped];
 [self displayState:message];
}
- (void)undo:(id)sender{
 BOOL ok=[self.session restore];self.applied=nil;
 [self displayState:ok?@"已恢复原指针。你可以继续在左侧试用。":@"部分指针未恢复。可再试一次，或注销后重新登录。"];
}
- (void)toggleLogin:(NSButton *)sender {
 if(self.testing)return;
 BOOL requested=sender.state==NSControlStateValueOn;
 NSError *error=nil;
 BOOL ok=NBSetLogin(requested,&error);
 sender.state=NBLoginOn()?NSControlStateValueOn:NSControlStateValueOff;
 if(ok){[self displayState:nil];return;}
 [self displayState:[NBLoginState() isEqual:@"requires-approval"]?@"请在系统设置的「登录项与扩展」中允许娜宝指针。":@"登录项未更新。请检查系统设置中的登录项。"];
}
- (void)applicationDidBecomeActive:(NSNotification*)n {
 if(self.testing || !self.loginBox)return;
 NSControlStateValue state=NBLoginOn()?NSControlStateValueOn:NSControlStateValueOff;
 if(state!=self.loginBox.state){self.loginBox.state=state;[self displayState:nil];}
}
- (void)applicationDidFinishLaunching:(NSNotification*)n{
 BOOL fromLogin=self.quietStart || NBLoginLaunch();
 [self makeWindow];
 BOOL enabled=NBLoginOn();
 if(enabled)[self apply:nil];
 if(enabled && fromLogin && self.session.count) {
  [self.window orderOut:nil];
  [NSApp hide:nil];
  return;
 }
 [self.window makeKeyAndOrderFront:nil];
 if(!fromLogin)[NSApp activateIgnoringOtherApps:YES];
}
- (void)showWindow:(id)sender {
 [NSApp unhide:nil];
 if(self.window.miniaturized)[self.window deminiaturize:nil];
 [self.window makeKeyAndOrderFront:nil];
}
- (BOOL)applicationShouldHandleReopen:(NSApplication*)sender hasVisibleWindows:(BOOL)visible{
 if(!visible || !self.window.isVisible)[self showWindow:nil];return YES;
}
- (BOOL)windowShouldClose:(NSWindow *)sender {
 if(self.session.count && NBLoginOn()){
  [NSApp hide:nil];return NO;
 }
 [NSApp terminate:nil];return NO;
}
- (NSApplicationTerminateReply)applicationShouldTerminate:(NSApplication *)s{
 if(!self.session.count||[self.session restore])return NSTerminateNow;
 NSAlert *alert=[NSAlert new];alert.messageText=@"还有指针未能恢复";
 alert.informativeText=@"可返回窗口再试一次。若直接退出后仍有残留，注销并重新登录可恢复系统指针。";
 [alert addButtonWithTitle:@"返回重试"];[alert addButtonWithTitle:@"退出"];
 return [alert runModal]==NSAlertFirstButtonReturn?NSTerminateCancel:NSTerminateNow;
}
- (void)applicationWillTerminate:(NSNotification*)n{[self.timer invalidate];[self.session restore];}
- (BOOL)testWindow:(NSString*)path{
 self.testing=YES;[self makeWindow];
 for(int n=0;n<2;n++)for(int g=0;g<3;g++){
   self.paint.selectedSegment=n;self.size.selectedSegment=g;[self changed:nil];
   for(int i=0;i<5;i++){
    self.choice=i;[self pose];
    if(self.pad.pointers.count!=(i==4?12:1)||self.pad.pointers.count!=self.frames.count||!self.options[i].chosen)return NO;
   }
 }
 self.paint.selectedSegment=0;self.size.selectedSegment=1;self.choice=0;[self changed:nil];
 for(int n=0;n<2;n++) {
  if(n){self.paint.selectedSegment=1;self.size.selectedSegment=2;self.choice=1;[self toggleLight:nil];[self changed:nil];}
  [self.board layoutSubtreeIfNeeded];NSRect bounds=self.board.bounds;
  NSBitmapImageRep *rep=[self.board bitmapImageRepForCachingDisplayInRect:bounds];
  [self.board cacheDisplayInRect:bounds toBitmapImageRep:rep];
  NSData *bytes=[rep representationUsingType:NSBitmapImageFileTypePNG properties:@{}];
  if(![bytes writeToFile:[path stringByAppendingPathComponent:n?@"mac-dark.png":@"mac-light.png"] atomically:YES])return NO;
 }
 return !self.session.count;
}
@end
int main(int argc,const char* argv[]) {
 @autoreleasepool {
  if(argc==2 && (!strcmp(argv[1],"--enable-login") || !strcmp(argv[1],"--disable-login") || !strcmp(argv[1],"--login-status"))){
    return (int)NBLoginCommand([NSString stringWithUTF8String:argv[1]]);
  }
  [NSApplication sharedApplication];
  if(argc==2&&strcmp(argv[1],"--check")==0){
   [NSApp setActivationPolicy:NSApplicationActivationPolicyProhibited];return [[[NBSession alloc]initForTest:YES] check];
  }
  if(argc==3&&strcmp(argv[1],"--snapshot")==0){
   [NSApp setActivationPolicy:NSApplicationActivationPolicyProhibited];NBApp *ui=[NBApp new];return [ui testWindow:[NSString stringWithUTF8String:argv[2]]]?0:4;
  }
  [NSApp setActivationPolicy:NSApplicationActivationPolicyRegular];
  static NBApp *delegate;delegate=[NBApp new];NSApp.delegate=delegate;
  delegate.quietStart=[NSProcessInfo.processInfo.arguments containsObject:@"--login-start"];
  NSMenu *bar=[NSMenu new];NSMenuItem *app=[NSMenuItem new];[bar addItem:app];NSMenu *menu=[NSMenu new];
  [menu addItemWithTitle:@"关于娜宝指针" action:@selector(orderFrontStandardAboutPanel:) keyEquivalent:@""];
  [menu addItem:NSMenuItem.separatorItem];
  NSMenuItem *show=[menu addItemWithTitle:@"显示娜宝指针" action:@selector(showWindow:) keyEquivalent:@"0"];show.target=delegate;
  [menu addItemWithTitle:@"隐藏娜宝指针" action:@selector(hide:) keyEquivalent:@"h"];
  [menu addItemWithTitle:@"退出并恢复指针" action:@selector(terminate:) keyEquivalent:@"q"];
  app.submenu=menu;NSApp.mainMenu=bar;
  [NSApp run];(void)delegate;
 }
 return 0;
}
