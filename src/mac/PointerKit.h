#import <Cocoa/Cocoa.h>

@interface NBShape : NSObject
@property CGSize size;
@property CGPoint point;
@property NSUInteger frames;
@property CGFloat duration;
@property (strong) NSArray *images;
+ (instancetype)decode:(NSDictionary *)source;
- (BOOL)compatible:(NBShape *)other;
- (NSCursor *)cursorForFrame:(NSUInteger)index;
@end

NSDictionary<NSString*, NBShape*> *ReadTheme(NSString *tone,NSInteger scale);
NSString * const NBMainArrow = @"com.apple.coregraphics.Arrow";
NSString * const NBNewArrow = @"com.apple.coregraphics.ArrowS";

@interface NBSession : NSObject
@property (readonly) BOOL available;
@property (readonly) NSUInteger count;
@property (readonly) NSUInteger skipped;
- (instancetype)initForTest:(BOOL)unit;
- (BOOL)enable:(NSDictionary<NSString*, NBShape*>*)shapes onlyArrow:(BOOL)primary;
- (BOOL)restore;
- (int)check;
@end
