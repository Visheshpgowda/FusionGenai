import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

import Header from "@/components/shared/Header";
import { ProfileForm } from "@/components/shared/TransformationForm";
import { transformationTypes } from "@/constants";
import { getUserById } from "@/lib/actions/user.actions";
import { getImageById } from "@/lib/actions/image.actions";
import { SearchParamProps } from "@/types/index.d";
import { TransformationTypeKey } from '@/types/index.d';
import { ReactElement } from "react";

type Props = {
  params: Promise<{ id: string }>
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}
const Page = async ({ params, searchParams }: Props): Promise<ReactElement> => {
  const { userId, redirectToSignIn } = await auth()
  
  if (!userId) return redirectToSignIn()
    const { id } = await params; // Resolving the `id` from `params`
  const user = await getUserById(userId);
  const image = await getImageById(id);

  const transformation =
    transformationTypes[image.transformationType as TransformationTypeKey];

  return (
    <>
      <Header title={transformation.title} subtitle={transformation.subTitle} />

      <section className="mt-10">
        < ProfileForm
          action="Update"
          userId={user?.id || ""}
          type={image.transformationType as TransformationTypeKey}
          creditBalance={user?.creditBalance || 0}
          config={image.config}
          data={image}
        />
      </section>
    </>
  );
};

export default Page;