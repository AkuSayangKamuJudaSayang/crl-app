import { NextResponse } from 'next/server';
import { getAuthenticatedUser } from '../../../lib/auth';
import { getCoordinatorUser } from '../../../lib/portalAuth';
import { withSchoolScope } from '../../../lib/prisma';
import { logSecureError } from '../../../lib/security';
import {
  approveTransferee, coordinatorTransferees, submitTransferees, teacherTransferees,
} from '../../../lib/transferees';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

function response(result, status = 200) {
  return NextResponse.json(result, { status, headers: { 'Cache-Control': 'private, no-store' } });
}

async function handle(request, write) {
  const params = request.nextUrl.searchParams;
  const coordinator = params.get('role') === 'coordinator';
  try {
    const user = await (coordinator ? getCoordinatorUser(request) : getAuthenticatedUser(request));
    if (!user) return response({ error: 'Sign in to manage transferees.' }, 401);
    let body;
    if (write) {
      body = await request.json().catch(() => null);
      if (!body || Array.isArray(body) || typeof body !== 'object') return response({ error: 'Invalid transferee request.' }, 400);
    }
    if (write && body.action !== (coordinator ? 'approve' : 'submit')) {
      return response({ error: 'This action is unavailable for your account.' }, 403);
    }
    const result = await withSchoolScope(user.schoolId, db => {
      if (coordinator) return write ? approveTransferee(db, user, body) : coordinatorTransferees(db, user.schoolId);
      return write ? submitTransferees(db, user, body) : teacherTransferees(db, user, params.get('section'));
    });
    return response(result);
  } catch (error) {
    if (error.status >= 400 && error.status < 500) return response({ error: error.message }, error.status);
    if (error.code === 'P2002') {
      return response({ error: 'A learner with this name or LRN is already assigned or enrolled for this school year.' }, 409);
    }
    logSecureError('Transferee request failed', error);
    return response({ error: 'Unable to complete the transferee request. Please try again.' }, 500);
  }
}

export const GET = request => handle(request, false);
export const POST = request => handle(request, true);
