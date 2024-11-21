import { clerkMiddleware } from '@clerk/nextjs/server'

// Make sure that the `/api/webhooks(.*)` route is not protected here
export default clerkMiddleware()

export const config = {
  matcher: [
    // Skip Next.js internals and all static files, unless found in search params
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    // Always run for API routes
    '/(api|trpc)(.*)',
  ],
}







// export function middleware(req: NextRequest) {
//   const basicAuth = req.headers.get('authorization');

//   const USERNAME = process.env.AUTH_USERNAME;
//   const PASSWORD = process.env.AUTH_PASSWORD;

//   if (!basicAuth) {
//     return new NextResponse('Unauthorized', {
//       status: 401,
//       headers: {
//         'WWW-Authenticate': 'Basic realm="Secure Area"',
//       },
//     });
//   }

//   const authValue = basicAuth.split(' ')[1];
//   const [user, pass] = Buffer.from(authValue, 'base64').toString().split(':');

//   if (user === USERNAME && pass === PASSWORD) {
//     return NextResponse.next(); // Allow request
//   }

//   return new NextResponse('Unauthorized', {
//     status: 401,
//     headers: {
//       'WWW-Authenticate': 'Basic realm="Secure Area"',
//     },
//   });
// }
