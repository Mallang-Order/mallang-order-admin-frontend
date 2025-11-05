'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useState } from 'react';
import Image from 'next/image';
import { toast } from 'sonner';

const loginSchema = z.object({
  email: z.string().min(1, 'Email is required').email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

type LoginFormData = z.infer<typeof loginSchema>;

export default function Login() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    watch,
    setValue,
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const email = watch('email');

  const handleClearEmail = () => {
    setValue('email', '');
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const onSubmit = async (data: LoginFormData) => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error('Login failed');
      }

            // 1. API 응답에서 토큰 받아오기 (가장 중요!)
      const { accessToken, refreshToken } = await response.json();

      // 2. 받아온 토큰이 올바른지 콘솔에서 확인
      console.log('✅ Received from API:');
      console.log('Access Token:', accessToken);
      console.log('Refresh Token:', refreshToken);

      if (!accessToken || !refreshToken) {
        toast.error('서버로부터 토큰을 받지 못했습니다.');
        return;
      }

      // 3. 토큰 저장
      localStorage.setItem('accessToken', accessToken);
      localStorage.setItem('refreshToken', refreshToken);

      // path=/; secure; samesite=strict 와 같은 옵션을 추가하는 것이 좋습니다.
      document.cookie = `accessToken=${accessToken}; path=/;`;
      document.cookie = `refreshToken=${refreshToken}; path=/;`;

      // 4. 저장 후 확인
      console.log('✅ Verifying storage:');
      console.log('LocalStorage (accessToken):', localStorage.getItem('accessToken'));
      console.log('Cookies:', document.cookie);

      toast.success('로그인 성공!');
      router.push('/dashboard'); // 대시보드로 리디렉션

    } catch (error) {
      console.error('Login failed:', error);
      toast('로그인에 실패했습니다');
    }
  };

  return (
    <div className='min-h-screen flex justify-center bg-white py-12 px-4 sm:px-6 lg:px-8 mt-[86px]'>
      <div>
        <div>
          <div className='flex flex-col gap-2'>
            <h2 className='text-[40px] inter-bold font-bold text-indigo-900'>
              Login
            </h2>
            <p className='inter-regular text-[15px] text-indigo-700'>
              로그인하고 효율적인 가게 관리를 시작해볼까요?
            </p>
          </div>
        </div>
        <form
          className='mt-10 gap-5 w-[360px]'
          onSubmit={handleSubmit(onSubmit)}
        >
          <div className='rounded-md space-y-6'>
            <div className='flex flex-col'>
              <label htmlFor='email' className='mb-1 text-sm font-medium text-indigo-900'>
                Email
              </label>
              <div className='relative'>
                <input
                  id='email'
                  type='email'
                  autoComplete='email'
                  {...register('email')}
                  className={`appearance-none rounded-[8px] block w-full px-3 py-2 border ${
                    errors.email ? 'border-indigo-500' : 'border-indigo-300'
                  } placeholder-indigo-400 text-indigo-900 focus:outline-none focus:border-indigo-600 sm:text-sm`}
                  placeholder='youremail@example.com'
                  style={{ minHeight: '36px' }}
                />
                {email && (
                  <button
                    type='button'
                    onClick={handleClearEmail}
                    className='absolute right-3 top-1/2 -translate-y-1/2 text-indigo-400 hover:text-indigo-600 z-10'
                  >
                    ✕
                  </button>
                )}
              </div>
              {errors.email && (
                <p className='mt-1 text-sm text-indigo-700'>{errors.email.message}</p>
              )}
            </div>

            <div className='flex flex-col'>
              <label htmlFor='password' className='mb-1 text-sm font-medium text-indigo-900'>
                Password
              </label>
              <div className='relative'>
                <input
                  id='password'
                  type={showPassword ? 'text' : 'password'}
                  autoComplete='current-password'
                  {...register('password')}
                  className={`appearance-none rounded-[8px] block w-full px-3 py-2 border ${
                    errors.password ? 'border-indigo-500' : 'border-indigo-300'
                  } placeholder-indigo-400 text-indigo-900 focus:outline-none focus:border-indigo-600 sm:text-sm`}
                  placeholder='Enter your password'
                  style={{ minHeight: '36px' }}
                />
                <button
                  type='button'
                  onClick={togglePasswordVisibility}
                  className='absolute right-3 top-1/2 -translate-y-1/2 z-10 focus:ring-0'
                >
                  <Image
                    src={showPassword ? '/Hide.svg' : '/Show.svg'}
                    alt={showPassword ? 'Hide password' : 'Show password'}
                    width={18}
                    height={18}
                  />
                </button>
              </div>
              {errors.password && (
                <p className='mt-1 text-sm text-indigo-700'>{errors.password.message}</p>
              )}
            </div>
          </div>

          <div>
            <button
              type='submit'
              disabled={isSubmitting}
              className='mt-5 group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed'
            >
              {isSubmitting ? 'Logging in...' : 'Login'}
            </button>
          </div>
        </form>

        <Link
          href='/signup'
          className='font-medium text-indigo-600 w-[360px] flex justify-center mt-[18px]'
        >
          계정이 없으신가요? Sign up
        </Link>
      </div>
    </div>
  );
}
