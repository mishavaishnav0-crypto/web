import { cookies } from 'next/headers';
import { SESSION_SECONDS, newSession, validSession } from '@/lib/admin';

const NAME = 'kpop_admin';
const OPTIONS = { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'strict', path: '/admin' };

export const signedIn = async () => validSession((await cookies()).get(NAME)?.value);
export const startSession = async () => (await cookies()).set(NAME, newSession(), { ...OPTIONS, maxAge: SESSION_SECONDS });
export const endSession = async () => (await cookies()).set(NAME, '', { ...OPTIONS, maxAge: 0 });
