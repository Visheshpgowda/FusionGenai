'use client'

import { ArrowRight, Code2Icon, CodeIcon, ImageIcon, Music, UploadIcon, VideoIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { MessageSquare } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { Collection } from "@/components/shared/Collections";
import { SearchParamProps } from "@/types/index.d";
import { getAllImages } from "@/lib/actions/image.actions";
// import ImageIcon2 from "/assets/icons/image.svg";
// import StarsIcon from "/assets/icons/stars.svg";
// import ScanIcon from "/assets/icons/scan.svg";
// import FilterIcon from "/assets/icons/filter.svg";
// import CameraIcon from "/assets/icons/camera.svg";
// import ProfileIcon from "/assets/icons/profile.svg";
// import BagIcon from "/assets/icons/bag.svg";
const tools = [
  {
    label: "Text-extractor",
    icon: Code2Icon,
    color: 'text-blue-700',
    bgColor: "bg-blue-700/10",
    href: "/text"
  },
  {
    label: "Conversation",
    icon: MessageSquare,
    color: 'text-violet-500',
    bgColor: "bg-violet-500/10",
    href: "/conversation"
  },
  {
    label: "Music-generator",
    icon: Music,
    color: 'text-pink-700',
    bgColor: "bg-pink-700/10",
    href: "/music"
  },
  {
    label: "Image-generator",
    icon: ImageIcon,
    color: 'text-emerald-700',
    bgColor: "bg-emerald-700/10",
    href: "/image"
  },
  {
    label: "Video-generator",
    icon: VideoIcon,
    color: 'text-orange-700',
    bgColor: "bg-orange-700/10",
    href: "/video"
  },
  {
    label: "Code-generator",
    icon: CodeIcon,
    color: 'text-green-700',
    bgColor: "bg-green-700/10",
    href: "/code"
  },
  {
    label: "Post-generator",
    icon: ImageIcon,
    color: 'text-blue-700',
    bgColor: "bg-black-700/10",
    href: "/social-share"
  },
  {
    label: "Video-uploader",
    icon: UploadIcon,
    color: 'text-violet-700',
    bgColor: "bg-white-700/10",
    href: "/video-upload"
  },
  {
    label: "uploaded-Videos",
    icon: VideoIcon,
    color: 'text-green-700',
    bgColor: "bg-white-700/10",
    href: "/videos"
  },
  {
    label: "Image Restore",
    href: "/transformations/add/restore",
    icon: "/assets/icons/image.svg",
    bgColor: "bg-blue-200", // Background color
  },
  {
    label: "Generative Fill",
    href: "/transformations/add/fill",
    icon: "/assets/icons/stars.svg",
    bgColor: "bg-yellow-200", // Background color
  },
  {
    label: "Object Remove",
    href: "/transformations/add/remove",
    icon: "/assets/icons/scan.svg",
    bgColor: "bg-red-200", // Background color
  },
  {
    label: "Object Recolor",
    href: "/transformations/add/recolor",
    icon: "/assets/icons/filter.svg",
    bgColor: "bg-green-200", // Background color
  },
  {
    label: "Background Remove",
    href: "/transformations/add/removeBackground",
    icon: "/assets/icons/camera.svg",
    bgColor: "bg-purple-200", // Background color
  },
  {
    label: "Profile",
    href: "/profile-edit",
    icon: "/assets/icons/profile.svg",
    bgColor: "bg-pink-200", // Background color
  },
  {
    label: "Buy Credits",
    href: "/credits",
    icon: "/assets/icons/bag.svg",
    bgColor: "bg-orange-200", // Background color
  }
];
import { useEffect, useState } from "react";
// your imports

const DashboardPage = () => {
  const [images, setImages] = useState<any>(null);
  const router = useRouter();
  const searchParams = useSearchParams(); // Use this hook to access query params

  const page = Number(searchParams?.get('page')) || 1;
  const searchQuery = searchParams?.get('query') || "";

  useEffect(() => {
    const fetchImages = async () => {
      const result = await getAllImages({ page, searchQuery });
      setImages(result);
    };
    fetchImages();
  }, [page, searchQuery]);

  return (
    <div className="mb-20 space-y-4">
      {/* Sticky Header */}
      <div className="sticky top-0 bg-white shadow-sm z-10 py-4">
        <h2 className="text-2xl md:text-4xl font-bold text-center bg-clip-text text-transparent bg-gradient-to-r from-blue-500 to-purple-600">
          Explore the Power of AI
        </h2>
        <p className="text-muted-foreground font-light text-sm md:text-lg text-center">
          Chat with the Smartest AI - Experience the Power of AI
        </p>
      </div>

      {/* Tools Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 px-4 md:px-20 lg:px-32 space-y-4 h-[60vh] overflow-y-auto">
        {tools.map((tool) => (
          <div
            key={tool.href}
            onClick={() => router.push(tool.href)}
            className="p-4 border-black/5 flex items-center justify-between hover:shadow-lg hover:scale-105 hover:bg-gradient-to-r from-indigo-50 to-white transition cursor-pointer rounded-lg"
          >
            <div className="flex items-center gap-x-4">
              <div className={cn("p-3 w-fit rounded-full shadow-sm", tool.bgColor)}>
                {typeof tool.icon === "string" ? (
                  <img src={tool.icon} alt={tool.label} className="w-8 h-8" />
                ) : (
                  <tool.icon className={cn("w-8 h-8", tool.color)} />
                )}
              </div>
              <div className="font-semibold">{tool.label}</div>
            </div>
            <ArrowRight className="w-5 h-5" />
          </div>
        ))}
      </div>

      {/* Call to Action Button */}
      

      {/* Collection Section */}
      <section className="sm:mt-12 mt-10">
        <Collection
          hasSearch={true}
          images={images?.data}
          totalPages={images?.totalPage}
          page={page}
        />
      </section>
      <div className="text-center mt-8">
        <button className="px-6 py-3 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition">
          <a
            href="https://medium.com/@RenderAnalytics/what-is-artificial-intelligence-and-how-does-it-work-for-beginners-5224aa0c472b"
            target="_blank"
            rel="noopener noreferrer"
            className="block w-full h-full text-white text-center"
          >
            Learn More About AI
          </a>
        </button>
      </div>
    </div>
  );
};

export default DashboardPage;