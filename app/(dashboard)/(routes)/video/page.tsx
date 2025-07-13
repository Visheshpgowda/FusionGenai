'use client'
import * as z from "zod"
import axios from 'axios'
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem } from "@/components/ui/form";
import { formSchema } from "./constant";
import Heading from "@/components/heading";
import { MessageSquare, Music, Video, X } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Input } from "@/components/ui/input";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Empty } from "@/components/Empty";
import { Loader } from "@/components/Loader";
import { cn } from "@/lib/utils";

const Videopage = () => {
  const router = useRouter();
  const [video, setvideo] = useState<string>();
  const [showErrorPopup, setShowErrorPopup] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      prompt: ""
    }
  });

  const isLoading = form.formState.isSubmitting;

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    try {
      setvideo(undefined);
      const response = await axios.post("/api/video", values)
      setvideo(response.data[0])
      form.reset();
    } catch (error: any) {
      console.log(error);
      setShowErrorPopup(true);
    } finally {
      router.refresh();
    }
  }

  return (
    <div>
      <Heading
        title="Video generation"
        description="Our most advanced video generation model."
        icon={Video}
        iconColor="text-orange-500"
        bgColor="bg-orange-500/10"
      />

      <div className="px-4 lg:px-8">
        <div>
          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(onSubmit)}
              className="rounded-lg border w-full p-4 px-3 md:px-3 focus-within:shadow-sm grid grid-cols-12 gap-2"
            >
              <FormField
                name="prompt"
                render={({ field }) => (
                  <FormItem className="col-span-12 lg:col-span-10">
                    <FormControl className="m-0 p-0">
                      <Input
                        className="border-0 outline-none focus-visible:ring-0 focus-visible:ring-transparent"
                        disabled={isLoading}
                        placeholder="lion hunting video"
                        {...field}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
              <Button className="col-span-12 lg:col-span-2 w-full" type="submit" disabled={isLoading} size="icon">
                Generate
              </Button>
            </form>
          </Form>
        </div>

        <div className="space-y-4 mt-4">
          {isLoading && (
            <div className="p-8 rounded-lg w-full flex items-center justify-center bg-muted">
              <Loader />
            </div>
          )}

          {!video && !isLoading && (
            <div>
              <Empty label="No music is generated" />
            </div>
          )}

          {video && (
            <video controls className="w-full aspect-video mt-8 rounded-lg border bg-black">
              <source src={video} />
            </video>
          )}
        </div>
      </div>

      {/* Error Popup */}
      {showErrorPopup && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4 relative">
            <button
              onClick={() => setShowErrorPopup(false)}
              className="absolute top-4 right-4 text-gray-500 hover:text-gray-700"
            >
              <X size={20} />
            </button>
            <div className="text-center">
              <div className="text-red-500 mb-4">
                <Video size={48} className="mx-auto" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Credits Empty
              </h3>
              <p className="text-gray-600 mb-6">
                You dont have enough credits to generate a video. Please purchase more credits to continue.
              </p>
              <div className="flex flex-col gap-2">
                <Button
                  onClick={() => setShowErrorPopup(false)}
                  className="w-full"
                >
                  Close
                </Button>
                <Button
                  onClick={() => router.push("/video_generator")}
                  variant="outline"
                  className="w-full"
                >
                  Try Beta Version
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Videopage;
