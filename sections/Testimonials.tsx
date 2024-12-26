"use client";

import avatar1 from "@/assets/avatar-1.png";
import avatar2 from "@/assets/avatar-2.png";
import avatar3 from "@/assets/avatar-3.png";
import avatar4 from "@/assets/avatar-4.png";
import avatar5 from "@/assets/avatar-5.png";
import avatar6 from "@/assets/avatar-6.png";
import avatar7 from "@/assets/avatar-7.png";
import avatar8 from "@/assets/avatar-8.png";
import avatar9 from "@/assets/avatar-9.png";
import Image from "next/image";
import { twMerge } from "tailwind-merge";
import { motion } from "framer-motion";
import React from "react";

const testimonials = [
  {
    text: "As a creative designer, this SaaS platform has been a game-changer for me. Its ability to remove backgrounds and resize images saves me hours of effort.",
    imageSrc: avatar1.src,
    name: "Aarav Mehta",
    username: "@aaravdesigner",
  },
  {
    text: "Our team's workflow has become so efficient! Uploading and editing videos with this tool has been seamless, and the object color customization is a bonus.",
    imageSrc: avatar2.src,
    name: "Ishita Sharma",
    username: "@ishitatechpro",
  },
  {
    text: "Managing my projects has never been easier. This app's background removal and pagination features are a must-have for content creators like me.",
    imageSrc: avatar3.src,
    name: "Rohan Gupta",
    username: "@rohanedits",
  },
  {
    text: "The ability to save high-quality images and edit videos on the go has revolutionized how I work with my clients.",
    imageSrc: avatar4.src,
    name: "Ananya Iyer",
    username: "@ananyaiyer",
  },
  {
    text: "This app simplifies our team’s content creation. Tasks like resizing images and changing object colors are now effortless.",
    imageSrc: avatar5.src,
    name: "Kabir Jain",
    username: "@kabirjain",
  },
  {
    text: "It's incredibly intuitive and powerful. From video uploads to automated background removal, this app does it all flawlessly.",
    imageSrc: avatar6.src,
    name: "Riya Patel",
    username: "@riyapatel",
  },
  {
    text: "We've integrated this app into our daily operations, and it has significantly improved our efficiency in managing video content and image processing.",
    imageSrc: avatar7.src,
    name: "Aakash Singh",
    username: "@aakash_innovates",
  },
  {
    text: "Tasks like changing object colors and handling multiple image edits with pagination are now smooth and efficient with this platform.",
    imageSrc: avatar8.src,
    name: "Neha Kapoor",
    username: "@nehakapoor",
  },
  {
    text: "This tool is perfect for teams with diverse needs. It supports everything from video uploads to advanced image customization.",
    imageSrc: avatar9.src,
    name: "Dev Mishra",
    username: "@devmishra",
  },
];


const firstColumn = testimonials.slice(0, 3);
const secondColumn = testimonials.slice(3, 6);
const thirdColumn = testimonials.slice(6, 9);

const TestimonialsColumn = (props: {
  className?: string;
  testimonials: typeof testimonials;
  duration?: number
}) => (
  <div className={props.className}>
    <motion.div
      animate={{ 
        translateY: "-50%"
      }}
      transition={{
        duration: props.duration || 10,
        repeat: Infinity,
        ease: "linear",
        repeatType: "loop",
      }}
      className="flex flex-col gap-6 pb-6"
    >
      {/* React Fragment  */}
      {[...new Array(2)].fill(0).map((_, index) => (
        <React.Fragment key={index}>
          {props.testimonials.map(({ text, imageSrc, name, username }) => (
            <div className="card" key={text}>
              <div>{text}</div>
              <div className="flex items-center gap-2 mt-5">
                <Image
                  src={imageSrc}
                  alt={name}
                  width={40}
                  height={40}
                  className="h-10 w-10 rounded-full"
                />
                <div className="flex flex-col">
                  <div className="font-medium tracking-tight leading-5">
                    {name}
                  </div>
                  <div className="leading-5 tracking-tight">{username}</div>
                </div>
              </div>
            </div>
          ))}
        </React.Fragment>
      ))}
    </motion.div>
  </div>
);

export const Testimonials = () => {
  return (
    <section className="bg-white">
      <div className="container">
        <div className="section-heading">
          <div className="flex justify-center">
            <div className="tag">Testimonials</div>
          </div>
          <h2 className="section-title mt-5">What our users say</h2>
          <p className="section-description">
            From intutive design to powerful features, our app has become an
            essential tool for users around the world.
          </p>
        </div>

        <div className="flex justify-center gap-6 mt-10 [mask-image:linear-gradient(to_bottom,transparent,black_25%,black_75%,transparent)] max-h-[738px] overflow-hidden">
          <TestimonialsColumn testimonials={firstColumn} duration={15} />
          <TestimonialsColumn
            testimonials={secondColumn}
            className="hidden md:block"
            duration={19}
          />
          <TestimonialsColumn
            testimonials={thirdColumn}
            className="hidden lg:block"
            duration={17}
          />
        </div>
      </div>
    </section>
  );
};