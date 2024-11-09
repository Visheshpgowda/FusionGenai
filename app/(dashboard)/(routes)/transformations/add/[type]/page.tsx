// import React, { useEffect, useState } from 'react';
// import Header from '@/components/shared/Header';
// import { transformationTypes } from "@/constants";
// import { SearchParamProps } from '@/types/index.d';
// import { ProfileForm } from '@/components/shared/TransformationForm';
// import { auth } from "@clerk/nextjs";
// import { getUserById } from '@/lib/actions/user.actions';
// import { useRouter } from 'next/router';
// import { TransformationTypeKey } from '@/types/index.d';
// import { redirect } from 'next/navigation';

// const AddTransformationPage = async ({ params: { type } }: SearchParamProps) => {
//   const { userId } = auth();  // Correctly destructure userId from auth()

//   if (!userId) {
//     redirect('/sign-in');  // Redirect if no userId is found
//     return null;  // Return null to stop execution if redirected
//   }

//   const user = await getUserById(userId);  // Pass the string userId to getUserById

//   if (!user) {
//     redirect('/sign-in');  // Redirect if the user is not found in the database
//     return null;  // Return null to stop execution if redirected
//   }

//   const transformation = transformationTypes[type];

//   return (
//     <>
//       <Header title={transformation.title} subtitle={transformation.subTitle} />
//       <section className="mt-10">
//         <ProfileForm
//           action="Add"
//           userId={user.id}  // Pass the user's id (ensure this is a string)
//           type={transformation.type as TransformationTypeKey}
//           creditBalance={user.creditBalance}
//         />
//       </section>
//     </>
//   );
// }

// export default AddTransformationPage;
import React from 'react'

function page() {
  return (
    <div>
      
    </div>
  )
}

export default page
