// fetchWithToken.ts

export async function fetchWithToken(
  url: string,
  options: RequestInit = {}
): Promise<Response> {
  const headers = new Headers({
    'Content-Type': 'application/json',
    ...options.headers,
  });

  const accessToken = localStorage.getItem('accessToken');
  if (accessToken) {
    headers.set('access', accessToken);
  }

  try {
    const response = await fetch(url, { ...options, headers });

    if (response.status === 401) {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      window.location.href = '/login';
      throw new Error('인증 만료: 다시 로그인 필요');
    }

    return response;
  } catch (error) {
    console.error('Fetch with token failed:', error);
    throw error;
  }
}