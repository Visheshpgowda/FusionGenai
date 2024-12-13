import React, { useEffect, useState } from 'react';
import Header from '@/components/shared/Header';
import { transformationTypes } from "@/constants";
import { SearchParamProps } from '@/types/index.d';
import { ProfileForm } from '@/components/shared/TransformationForm';
import { auth } from "@clerk/nextjs/server";
import { getUserById } from '@/lib/actions/user.actions';
import { useRouter } from 'next/router';
import { TransformationTypeKey } from '@/types/index.d';
import { redirect, useParams } from 'next/navigation';
import { ReactElement } from "react";

type Props = {
  params: Promise<{ type: string }>
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}
const AddTransformationPage = async ({ params, searchParams }: Props): Promise<ReactElement>  => {
  const { userId, redirectToSignIn } = await auth()
  
  if (!userId) return redirectToSignIn()

  const user = await getUserById(userId);  // Pass the string userId to getUserById
  
  if (!user) {
    redirect('/sign-in');  // Redirect if the user is not found in the database
    return <></>;  // Return null to stop execution if redirected
  }
  const { type } = await params;
  console.log(type) // Resolving the `type` from `params`
  const transformation = await transformationTypes[type as keyof typeof transformationTypes];

  return (
    <>
  <Header title={transformation.title} subtitle={transformation.subTitle} />
  <section className="mt-10 ml-10 mr-10 flex flex-col  gap-4">
   
    <ProfileForm
      action="Add"
      userId={user.id} // Pass the user's id (ensure this is a string)
      type={transformation.type as TransformationTypeKey}
      creditBalance={user.creditBalance}
    />
  </section>
  </>

  );
}

export default AddTransformationPage;

