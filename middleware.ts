import { NextRequest, NextResponse } from 'next/server';

export function middleware(req: NextRequest) {
  const basicAuth = req.headers.get('authorization');

  const USERNAME = process.env.AUTH_USERNAME;
  const PASSWORD = process.env.AUTH_PASSWORD;

  if (!basicAuth) {
    return new NextResponse('Unauthorized', {
      status: 401,
      headers: {
        'WWW-Authenticate': 'Basic realm="Secure Area"',
      },
    });
  }

  const authValue = basicAuth.split(' ')[1];
  const [user, pass] = Buffer.from(authValue, 'base64').toString().split(':');

  if (user === USERNAME && pass === PASSWORD) {
    return NextResponse.next(); // Allow request
  }

  return new NextResponse('Unauthorized', {
    status: 401,
    headers: {
      'WWW-Authenticate': 'Basic realm="Secure Area"',
    },
  });
}
