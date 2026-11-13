import { setSessionCookie, VALID_CREDENTIALS } from '$lib/server/auth';
import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
	// Jika user sudah terotentikasi, alihkan ke dashboard utama
	if (locals.user) {
		throw redirect(303, '/');
	}
	return {};
};

export const actions: Actions = {
	default: async ({ request, cookies }) => {
		const data = await request.formData();
		const password = data.get('password')?.toString().trim() ?? '';

		if (!password) {
			return fail(400, {
				error: 'Kode akses / password wajib diisi.'
			});
		}

		// Validasi kode akses statis
		if (password !== VALID_CREDENTIALS.password) {
			return fail(400, {
				error: 'Kode akses tidak valid. Silakan periksa kembali.'
			});
		}

		// Set HttpOnly secure session cookie dengan user default
		setSessionCookie(cookies, VALID_CREDENTIALS.username);

		// Redirect ke portal setelah login sukses
		throw redirect(303, '/');
	}
};
