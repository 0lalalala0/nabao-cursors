#import <ServiceManagement/ServiceManagement.h>
#import <CoreServices/CoreServices.h>

// Only the main application is a login item. There is no helper or keep-alive.
static BOOL NBLoginOn(void) {
 if (@available(macOS 13.0, *)) return SMAppService.mainAppService.status == SMAppServiceStatusEnabled;
 return NO;
}
static NSString *NBLoginState(void) {
 if (@available(macOS 13.0, *)) {
  switch(SMAppService.mainAppService.status) {
   case SMAppServiceStatusEnabled: return @"enabled";
   case SMAppServiceStatusRequiresApproval: return @"requires-approval";
   case SMAppServiceStatusNotRegistered: return @"not-registered";
   case SMAppServiceStatusNotFound: return @"not-found";
  }
 }
 return @"unavailable";
}
static BOOL NBSetLogin(BOOL turnOn, NSError **problem) {
 if (@available(macOS 13.0, *)) {
  SMAppService *service=SMAppService.mainAppService;
  if(turnOn) {
   if(service.status==SMAppServiceStatusEnabled)return YES;
   if(service.status==SMAppServiceStatusRequiresApproval)return NO;
   return [service registerAndReturnError:problem] && NBLoginOn();
  }
  if(service.status==SMAppServiceStatusNotRegistered)return YES;
  return [service unregisterAndReturnError:problem] && !NBLoginOn();
 }
 return NO;
}
static BOOL NBLoginLaunch(void) {
 NSAppleEventDescriptor *ev=NSAppleEventManager.sharedAppleEventManager.currentAppleEvent;
 if(ev.eventID!=kAEOpenApplication)return NO;
 return [ev paramDescriptorForKeyword:keyAEPropData].enumCodeValue==keyAELaunchedAsLogInItem ||
        [ev paramDescriptorForKeyword:keyAELaunchedAsLogInItem]!=nil;
}
static NSInteger NBLoginCommand(NSString *cmd) {
 @autoreleasepool {
  NSError *problem=nil;
  BOOL ok=YES;
  if([cmd isEqual:@"--enable-login"])ok=NBSetLogin(YES,&problem);
  if([cmd isEqual:@"--disable-login"])ok=NBSetLogin(NO,&problem);
  printf("NaBao login=%s app=%s\n",NBLoginState().UTF8String,NSBundle.mainBundle.bundlePath.fileSystemRepresentation);
  if(problem)fprintf(stderr,"%s (%s %ld)\n",problem.localizedDescription.UTF8String,problem.domain.UTF8String,(long)problem.code);
  return ok?0:1;
 }
}
