"use client";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Check, ChevronsUpDown } from "lucide-react";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Upload } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import Tesseract from "tesseract.js";

const frameworks = [
  { label: "English", value: "eng" },
  { label: "Kannada", value: "kan" },
  { label: "Tamil", value: "tam" },
  { label: "Hindi", value: "hin" },
  { label: "Bengali", value: "ben" },
  { label: "Telugu", value: "tel" },
  { label: "Marathi", value: "mar" },
  { label: "Gujarati", value: "guj" },
  { label: "Punjabi", value: "pan" },
  { label: "Malayalam", value: "mal" },
  { label: "Odia", value: "ori" },
  { label: "Urdu", value: "ura" },
  { label: "Assamese", value: "asm" },
  { label: "Maithili", value: "mai" },
  { label: "Sanskrit", value: "san" },
  { label: "Konkani", value: "kon" },
  { label: "Sindhi", value: "snd" },
  { label: "Kashmiri", value: "kas" },
  { label: "Nepali", value: "nep" },
  { label: "Dogri", value: "dog" },
  { label: "Manipuri", value: "mni" },
  { label: "Bodo", value: "bod" },
  { label: "Santhali", value: "sat" },
  { label: "Rajasthani", value: "raj" },
];

export default function Home() {
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [extractedText, setExtractedText] = useState<string>("");
  const [isExtracting, setIsExtracting] = useState<boolean>(false);
  const [resetMenu, setResetMenu] = useState<boolean>(false);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState("");
  const { toast } = useToast();

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImagePreview(URL.createObjectURL(file));
      setUploadedFile(file);
    }

    toast({
      description: "Image uploaded successfully",
    });
  };

  const extractText = async (file: File) => {
    setIsExtracting(true);

    try {
      const {
        data: { text },
      } = await Tesseract.recognize(file, value, {
        logger: (m) => console.log(m),
      });

      setExtractedText(text);
      setResetMenu(true);
    } catch (error) {
      console.log("Error while reading the file: ", error);
    }

    setIsExtracting(false);
  };

  const startImageExtraction = () => {
    if (uploadedFile) {
      extractText(uploadedFile);
    }
  };

  const backToMenu = () => {
    setImagePreview(null);
    setExtractedText("");
    setIsExtracting(false);
    setUploadedFile(null);
    setValue("");  // Reset language selection
    setResetMenu(false);
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        gap: "20px",
      }}
    >
      {!resetMenu && (
        <>
          <div className=" 
            w-full text-7xl flex justify-center items-center
            sm:w-full sm:text-8xl sm:flex sm:justify-center sm:items-center
            md:w-full md:text-8xl md:flex md:justify-center md:items-center 
            lg:w-full lg:text-8xl lg:flex lg:justify-center lg:items-center 
            xl:w-full xl:text-8xl xl:flex xl:justify-center xl:items-center            
            2xl:w-full 2xl:text-8xl 2xl:flex 2xl:justify-center 2xl:items-center 
            
            text-[#0f1947] font-bold ">
              Text Extractor
            </div>
            <div className="
            text-sm
            sm:text-lg
            md:text-lg
            lg:text-lg
            xl:text-lg
            2xl:text-lg 
            
            text-[#7C93C3] font-semibold">
              Get text from your images within a blink.
            </div>

          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "10px" }}>
            <Input
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              id="image-upload"
            />
            <Popover open={open} onOpenChange={setOpen}>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  role="combobox"
                  aria-expanded={open}
                  className="w-[200px] justify-between"
                >
                  {value
                    ? frameworks.find((framework) => framework.value === value)?.label
                    : "Select Language..."}
                  <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-[200px] p-0">
                <Command>
                  <CommandInput placeholder="Search framework..." />
                  <CommandList>
                    <CommandEmpty>No Languages found.</CommandEmpty>
                    <CommandGroup>
                      {frameworks.map((framework) => (
                        <CommandItem
                          key={framework.value}
                          value={framework.value}
                          onSelect={(currentValue) => {
                            setValue(currentValue === value ? "" : currentValue);
                            setOpen(false);
                          }}
                        >
                          <Check
                            className={cn(
                              "mr-2 h-4 w-4",
                              value === framework.value ? "opacity-100" : "opacity-0"
                            )}
                          />
                          {framework.label}
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  </CommandList>
                </Command>
              </PopoverContent>
            </Popover>
            <Button
              disabled={!uploadedFile || isExtracting}
              onClick={startImageExtraction}
            >
              {isExtracting ? "Extracting..." : "Extract Text"}
            </Button>
          </div>
        </>
      )}

      {resetMenu && (
        <>
          <div style={{ textAlign: "center" }}>
            <h2>Selected Image</h2>
            {imagePreview && (
              <img
                src={imagePreview}
                alt="Uploaded"
                style={{ maxHeight: "200px", maxWidth: "200px", objectFit: "contain" }}
              />
            )}
          </div>

          <div
            style={{
              padding: "10px",
              backgroundColor: "#f0f0f0",
              borderRadius: "5px",
              maxWidth: "400px",
              textAlign: "center",
            }}
          >
            <p>{extractedText}</p>
          </div>

          <Button onClick={backToMenu}>Back</Button>
        </>
      )}
    </div>
  );
}
