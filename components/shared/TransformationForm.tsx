"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { aspectRatioOptions, creditFee, defaultValues, transformationTypes } from "@/constants";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { Input } from "@/components/ui/input";
import { TransformationFormProps, Transformations } from "@/types/index.d";
import { CustomField } from "./CustomField";
import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { AspectRatioKey, debounce, deepMergeObjects } from "@/lib/utils";
import MediaUploader from "./MediaUploader";
import TransformedImage from "./TransformedImage";
import { updateCredits } from "@/lib/actions/user.actions";
import { getCldImageUrl } from "next-cloudinary";
import { addImage, updateImage } from "@/lib/actions/image.actions";
import { InsufficientCreditsModal } from "./InsufficientCreditsModal";

// Correct the form schema to ensure optional fields are marked properly
// Adjust the form schema to handle optional fields properly
// Form schema definition using Zod
export const formSchema = z.object({
  title: z.string(),
  publicId: z.string(),
  aspectRatio: z.string().optional(),  // Optional field
  color: z.string().optional(),        // Optional field
  prompt: z.string().optional(),       // Optional field
});

// ProfileForm function with type-safe initialValues
export function ProfileForm({
  action,
  data = null,
  userId,
  type,
  creditBalance,
  config = null,
}: TransformationFormProps) {
  const transformationType = transformationTypes[type];
  const [image, setImage] = useState(data);
  const [newTransformation, setNewTransformation] = useState<Transformations | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isTransforming, setIsTransforming] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [transformationConfig, setTransformationConfig] = useState(config);

  const router = useRouter();

  const initialValues =
    data && action === "Update"
      ? {
          title: data?.title ?? "",
          aspectRatio: data?.aspectRatio ?? undefined, // Allow undefined if not provided
          color: data?.color ?? undefined,
          prompt: data?.prompt ?? undefined,
          publicId: data?.publicId ?? "",
        }
      : defaultValues;

  // Initialize form with useForm, matching schema and initial values
  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: initialValues,
    mode: "onSubmit",
  });

  // Define the onSubmit handler
  async function onSubmit(values: z.infer<typeof formSchema>) {
     setIsSubmitting(true);

    if(data || image) {
      const transformationUrl = getCldImageUrl({
        width: image?.width,
        height: image?.height,
        src: image?.publicId || "",
        ...transformationConfig
      })
      

      const imageData = {
        title: values.title || "",
        publicId: image?.publicId || "",
        transformationType: type || "",
        width: image?.width || 0,
        height: image?.height || 0,
        config: transformationConfig || "",
        secureURL: image?.secureURL|| "",
        transformationURL: transformationUrl || "",
        aspectRatio: values.aspectRatio || "",
        prompt: values.prompt||"",
        color: values.color||"",
      }
      
      if(action === 'Add') {
        try {
          console.log(userId)
          const newImage = await addImage({
            image: imageData || "",
            userId,
            path: '/'
          })
          
          if(newImage) {
            form.reset()
            setImage(data)
            router.push(`/transformations/${newImage.id}`)
          }
        } catch (error) {
          console.log(error);
        }
      }

      if(action === 'Update') {
        try {
          const updatedImage = await updateImage({
            image: {
              ...imageData,
              _id: data?.id || ""
            },
            userId,
            path: `/transformations/${data?.id}`
          })

          if(updatedImage) {
            router.push(`/transformations/${updatedImage._id}`)
          }
        } catch (error) {
          console.log(error);
        }
      }
     }

     setIsSubmitting(false)
  }

  const onSelectFieldHandler = (value: string, onChangeField: (value: string) => void) => {
    const imageSize = aspectRatioOptions[value as AspectRatioKey];
    setImage((prevState: any) => ({
      ...prevState,
      aspectRatio: imageSize.aspectRatio,
      width: imageSize.width,
      height: imageSize.height,
    }));
    setNewTransformation(transformationType.config);

    return onChangeField(value);
  };

  const onInputChangeHandler = (
    fieldName: string,
    value: string,
    type: string,
    onChangeField: (value: string) => void
  ) => {
    debounce(() => {
      console.log("Debounced input change", fieldName, value);
      setNewTransformation((prevState: any) => ({
        ...prevState,
        [type]: {
          ...prevState?.[type],
          [fieldName === "prompt" ? "prompt" : "to"]: value, // Handling both remove and recolor fields
        },
      }));
    }, 1000)();
    return onChangeField(value);
  };

  const onTransformHandler = async () => {
    if (newTransformation === null) return; // Guard against invalid transformations

    console.log("Transformation triggered", newTransformation);
    setIsTransforming(true);
    setTransformationConfig(deepMergeObjects(newTransformation, transformationConfig));

    // Clear transformation to prevent re-triggering
    setNewTransformation(null);

    // Ensure the transition logic completes
    startTransition(async () => {
      // Add logic for updating credits if needed
      await updateCredits(userId,-1);

    });
  };

  useEffect(()=>{
    if(image && (type ==='restore' || type==='removeBackground')){
      setNewTransformation(transformationType.config)
    }
  },[image,transformationType.config,type])

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        {creditBalance<Math.abs(-1) && <InsufficientCreditsModal/>}
        <CustomField
          control={form.control}
          name="title"
          formLabel="Image Title"
          className="w-full"
          render={({ field }) => <Input {...field} className="input-field" />}
        />

        {type === "fill" && (
          <CustomField
            control={form.control}
            name="aspectRatio"
            formLabel="Aspect Ratio"
            className="w-full"
            render={({ field }) => (
              <Select
                onValueChange={(value) => onSelectFieldHandler(value, field.onChange)}
                value={field.value}
              >
                <SelectTrigger className="select-field">
                  <SelectValue placeholder="Select size" />
                </SelectTrigger>
                <SelectContent>
                  {Object.keys(aspectRatioOptions).map((key) => (
                    <SelectItem key={key} value={key} className="select-item">
                      {aspectRatioOptions[key as AspectRatioKey].label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        )}

        {(type === "remove" || type === "recolor") && (
          <div className="prompt-field">
            <CustomField
              control={form.control}
              name="prompt"
              formLabel={type === "remove" ? "Object to remove" : "Object to recolor"}
              className="w-full"
              render={({ field }) => (
                <Input
                  value={field.value}
                  className="input-field"
                  onChange={(e) =>
                    onInputChangeHandler("prompt", e.target.value, type, field.onChange)
                  }
                />
              )}
            />

            {type === "recolor" && (
              <CustomField
                control={form.control}
                name="color"
                formLabel="Replacement Color"
                className="w-full"
                render={({ field }) => (
                  <Input
                    value={field.value}
                    className="input-field"
                    onChange={(e) =>
                      onInputChangeHandler("color", e.target.value, "recolor", field.onChange)
                    }
                  />
                )}
              />
            )}
          </div>
        )}

        <div className="medial-uploader-field">
          <CustomField
            control={form.control}
            name="publicId"
            className="flex size-full flex-col"
            render={({ field }) => (
              <MediaUploader
                onValueChange={field.onChange}
                setImage={setImage}
                publicId={field.value}
                type={type}
                image={image}
              />
            )}
          />

          <TransformedImage
            image={image}
            type={type}
            title={form.getValues().title}
            isTransforming={isTransforming}
            setIsTransforming={setIsTransforming}
            transformationConfig={transformationConfig}
          />
        </div>

        <div className="flex flex-col gap-4">
          <Button
            type="button"
            className="submit-button capitalize"
            disabled={isTransforming || newTransformation === null}
            onClick={onTransformHandler}
          >
            {isTransforming ? "Transforming..." : "Apply Transformation"}
          </Button>
          <Button
            type="submit"
            className="submit-button capitalize"
            disabled={isSubmitting}
          >
            {isSubmitting ? "Submitting..." : "Save Image"}
          </Button>
        </div>
      </form>
    </Form>
  );
}
