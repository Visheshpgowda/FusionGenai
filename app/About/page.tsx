// types.ts

"use client"
interface FeatureCardProps {
    icon: React.ElementType;
    title: string;
    description: string;
  }
  
  interface TechStackCardProps {
    icon: React.ElementType;
    name: string;
    description: string;
  }
  
  interface SocialLink {
    icon: React.ElementType;
    label: string;
    href: string;
  }
  
  interface TechStack {
    icon: React.ElementType;
    name: string;
    description: string;
  }
  
  // AboutPage.tsx
  import React from 'react';
  import { 
    Github, 
    Linkedin, 
    Mail, 
    Terminal, 
    Image, 
    MessageSquare, 
    Music, 
    Video, 
    Camera, 
    Paintbrush, 
    Eraser, 
    Database, 
    Cloud, 
    Bot 
  } from 'lucide-react';
  import { Card, CardContent } from '@/components/ui/card';
  
  const FeatureCard: React.FC<FeatureCardProps> = ({ icon: Icon, title, description }) => (
    <div className="bg-white p-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
      <div className="flex items-center gap-3 mb-3">
        <div className="p-2 bg-blue-50 rounded-lg">
          <Icon className="w-6 h-6 text-blue-600" />
        </div>
        <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
      </div>
      <p className="text-gray-600">{description}</p>
    </div>
  );
  
  const TechStackCard: React.FC<TechStackCardProps> = ({ icon: Icon, name, description }) => (
    <div className="flex items-center gap-3 px-4 py-3 bg-white rounded-xl shadow-sm hover:shadow-md transition-all duration-300 transform hover:-translate-y-1">
      <Icon className="w-5 h-5 text-blue-600" />
      <div>
        <h4 className="font-medium text-gray-900">{name}</h4>
        <p className="text-sm text-gray-600">{description}</p>
      </div>
    </div>
  );
  
  const AboutPage: React.FC = () => {
    const socialLinks: SocialLink[] = [
      { icon: Github, label: 'GitHub', href: '#' },
      { icon: Linkedin, label: 'LinkedIn', href: '#' },
      { icon: Mail, label: 'Email', href: '#' }
    ];
  
    const techStack: TechStack[] = [
      {
        icon: Terminal,
        name: "Next.js",
        description: "Full-stack React framework for production"
      },
      {
        icon: Database,
        name: "Prisma",
        description: "Modern database ORM for Node.js"
      },
      {
        icon: Cloud,
        name: "Cloudinary",
        description: "Cloud-based media management"
      },
      {
        icon: Bot,
        name: "Gemini",
        description: "Google's advanced AI model"
      },
      {
        icon: MessageSquare,
        name: "OpenAI",
        description: "AI language and image generation"
      },
      {
        icon: Terminal,
        name: "Generative AI",
        description: "Custom AI model implementations"
      }
    ];
  
    const features: FeatureCardProps[] = [
      {
        icon: Music,
        title: "Music Generation",
        description: "Create original music compositions using advanced AI algorithms, with control over genre, style, and instruments."
      },
      {
        icon: Video,
        title: "Video Generation",
        description: "Generate high-quality video content with AI, perfect for creators and marketers looking for unique visual content."
      },
      {
        icon: Camera,
        title: "Photo Transmission",
        description: "Transform and enhance photos with AI-powered tools, enabling seamless style transfer and quality improvements."
      },
      {
        icon: Paintbrush,
        title: "Object Recolor",
        description: "Intelligently recolor specific objects in images while maintaining natural lighting and texture details."
      },
      {
        icon: Eraser,
        title: "Object Removal",
        description: "Seamlessly remove unwanted objects from images with advanced AI inpainting technology."
      },
      {
        icon: Terminal,
        title: "Advanced API",
        description: "Robust API integration allowing developers to incorporate our AI capabilities into their applications."
      }
    ];
  
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
        <div className="pt-20 pb-32 px-4 sm:px-6 lg:px-8 text-center relative overflow-hidden opacity-0 animate-fade-in">
          <div className="absolute inset-0 z-0">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-100/20 to-purple-100/20 backdrop-blur-3xl" />
          </div>
          <div className="relative z-10 max-w-4xl mx-auto">
            <h1 className="text-5xl font-bold text-gray-900 mb-6 bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-purple-600">
              Vishesh Pgowda
            </h1>
            <p className="text-xl text-gray-600 mb-8">
              Software Developer & Engineering Student at BMSCE
            </p>
          </div>
        </div>
  
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 -mt-20">
          <section className="bg-white/80 backdrop-blur-lg rounded-2xl shadow-xl p-8 mb-12 opacity-0 animate-fade-in">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">About Me</h2>
            <p className="text-gray-600 leading-relaxed text-lg">
              I&apos;m a passionate software developer and student, currently pursuing my engineering degree at BMSCE. 
              I specialize in building innovative solutions that leverage cutting-edge AI technology to solve real-world problems.
              My recent focus has been on developing a comprehensive AI-powered content generation platform that pushes the boundaries
              of what&apos;s possible with artificial intelligence.
            </p>
          </section>
  
          <Card className="border-0 shadow-xl mb-12 overflow-hidden bg-white/80 backdrop-blur-lg">
            <CardContent className="p-8">
              <div>
                <h2 className="text-3xl font-bold text-gray-900 mb-8">
                  AI Content Generation Platform
                </h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {features.map((feature, index) => (
                    <FeatureCard key={index} {...feature} />
                  ))}
                </div>
  
                <div className="mt-12 p-8 bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl">
                  <h3 className="text-2xl font-bold text-gray-900 mb-6">Technology Stack</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {techStack.map((tech, index) => (
                      <TechStackCard key={index} {...tech} />
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
  
          <section className="bg-white/80 backdrop-blur-lg rounded-2xl shadow-xl p-8 mb-20">
            <h2 className="text-2xl font-semibold text-gray-900 mb-6">Let&apos;s Connect</h2>
            <div className="flex flex-wrap gap-4">
              {socialLinks.map(({ icon: Icon, label, href }) => (
                <a
                  key={label}
                  href={href}
                  className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all duration-300 transform hover:-translate-y-1 hover:shadow-lg"
                >
                  <Icon className="w-5 h-5" />
                  <span>{label}</span>
                </a>
              ))}
            </div>
          </section>
        </div>
  
        <style jsx global>{`
          @keyframes fade-in {
            from {
              opacity: 0;
              transform: translateY(20px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }
  
          .animate-fade-in {
            animation: fade-in 0.8s ease-out forwards;
          }
        `}</style>
      </div>
    );
  };
  
  export default AboutPage;