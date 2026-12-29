// Server only. The cookie that keeps a customer signed in.
import { cookies } from 'next/headers';
import { SESSION_SECONDS, findCustomer } from './customers.js';

const NAME = 'kpop_customer';
const OPTIONS = { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/' };

export const sessionToken = async () => (await cookies()).get(NAME)?.value;
export const currentCustomer = async () => findCustomer(await sessionToken());
export const setSession = async (token) => (await cookies()).set(NAME, token, { ...OPTIONS, maxAge: SESSION_SECONDS });
export const clearSession = async () => (await cookies()).set(NAME, '', { ...OPTIONS, maxAge: 0 });
