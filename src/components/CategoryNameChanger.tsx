'use client';

import { Category } from '@/types/Category';
import {
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from './ui/dropdown-menu';
import { DropdownMenu, DropdownMenuTrigger } from './ui/dropdown-menu';
import Image from 'next/image';
import { useState } from 'react';
import { fetchWithToken } from '@/utils/fetchWithToken';
import { toast } from 'sonner';

// 1. Props 인터페이스에 onUpdate 추가
interface CategoryNameChangerProps {
  categories: Category[];
  onUpdate: () => void;
}

export default function CategoryNameChanger({
  categories,
  onUpdate, // 2. onUpdate prop 받기
}: CategoryNameChangerProps) {
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  // 3. 수정할 새 카테고리 이름을 위한 상태 추가
  const [newCategoryName, setNewCategoryName] = useState('');

  // 4. 카테고리 이름 변경을 처리하는 함수 구현
  const handleUpdateCategoryName = async () => {
    if (!selectedCategory) {
      toast.error('먼저 변경할 카테고리를 선택해주세요.');
      return;
    }
    if (!newCategoryName.trim()) {
      toast.error('새 카테고리 이름을 입력해주세요.');
      return;
    }

    try {
      const response = await fetchWithToken(
        `${process.env.NEXT_PUBLIC_API_URL}/api/category/${selectedCategory.category_id}`,
        {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ categoryName: newCategoryName }),
        }
      );

      if (!response.ok) {
        throw new Error('Failed to update category name');
      }

      toast.success('카테고리 이름이 성공적으로 변경되었습니다.');
      onUpdate(); // 부모 컴포넌트의 목록 새로고침 함수 호출

      // 상태 초기화
      setSelectedCategory(null);
      setNewCategoryName('');

    } catch (error) {
      console.error('Failed to update category name:', error);
      toast.error('카테고리 이름 변경에 실패했습니다.');
    }
  };

  return (
    <div className='flex w-full gap-8'>
      <div className='flex flex-col gap-2'>
        <DropdownMenu>
          <span className='inter-semibold'>변경할 카테고리</span>
          <DropdownMenuTrigger className='outline-0 w-[400px] border border-indigo-300 text-black rounded-2xl flex items-center'>
            <span className='inter-regular w-full p-4 text-left'>
              {selectedCategory?.category_name || '카테고리 선택'}
            </span>
            <Image
              src='/DownArrow.svg'
              alt='arrow-down'
              width={16}
              height={16}
              className='mx-4'
            />
          </DropdownMenuTrigger>

          <DropdownMenuContent className='w-[400px] left-0'>
            <DropdownMenuSeparator />
            {categories.map((category) => (
              <DropdownMenuItem
                className='w-[400px]'
                key={category.category_id}
                onSelect={() => setSelectedCategory(category)}
              >
                {category.category_name}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className='flex flex-col gap-2'>
        <label htmlFor='category-name' className='inter-semibold'>
          카테고리 이름 수정
        </label>
        <div className='flex gap-8 w-full'>
          <input
            id='category-name'
            type='text'
            placeholder='새로운 카테고리 이름'
            // 5. input 값을 상태와 연결
            value={newCategoryName}
            onChange={(e) => setNewCategoryName(e.target.value)}
            className='w-[400px] border border-indigo-300 rounded-2xl p-4 focus:outline-0 focus:border-indigo-500'
          />
          <button
            // 6. 버튼 클릭 시 함수 실행
            onClick={handleUpdateCategoryName}
            className='flex items-center justify-center gap-2 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white p-4 w-[200px]'
          >
            <Image src='/Submit.svg' alt='submit' width={16} height={16} />
            <span className='inter-regular'>이름 변경하기</span>
          </button>
        </div>
      </div>
    </div>
  );
}