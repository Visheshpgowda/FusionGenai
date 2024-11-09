import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { defaultValues } from "@/constants";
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
import { Input } from "@/components/ui/input";
import { TransformationFormProps } from "@/types/index.d";
import { CustomField } from "./CustomField";

// Correct the form schema to ensure optional fields are marked properly
// Adjust the form schema to handle optional fields properly
export const formSchema = 
z.object({
  title: z.string().min(1, "Title is required"),
  publicId: z.string().min(1, "Public ID is required"),
  aspectRatio: z.string().min(1, "Aspect ratio is required"), // Make required
  color: z.string().min(1, "Color is required"),               // Make required
  prompt: z.string().min(1, "Prompt is required"),             // Make required
});


export function ProfileForm({ action, data = null }: TransformationFormProps) {
  // Correctly handle initial values, making aspectRatio optional
  const initialValues = data && action === 'Update' ? {
    title: data?.title ?? '',
    aspectRatio: data?.aspectRatio ?? '',  // Ensure aspectRatio is initialized as undefined if not provided
    color: data?.color ?? '',  // Similarly, handle color and prompt as undefined
    prompt: data?.prompt ?? '',
    publicId: data?.publicId ?? '',
  } : defaultValues;

  // Initialize the form with useForm
  const form = useForm({
   
      resolver: zodResolver(formSchema),
      defaultValues: initialValues,
      mode: "onSubmit",
    });
    


  // Define the onSubmit handler
  const onSubmit = (data: z.infer<typeof formSchema>) => {
    console.log(data);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <CustomField 
          control={form.control}
          name="title"
          formLabel="Image Title"
          className="w-full"
          render={({ field }) => <Input {...field} className="input-field" />}
        />
        {/* Add more form fields as necessary */}
      </form>
    </Form>
  );
}
