'use client';

import React, { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import AdminProductForm from '@/components/AdminProductForm';

function NewProductPageInner() {
  const searchParams = useSearchParams();
  const editId = searchParams?.get('edit') || null;
  return <AdminProductForm editProductId={editId} />;
}

export default function AdminNewProductPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F7FBF8]" />}>
      <NewProductPageInner />
    </Suspense>
  );
}
