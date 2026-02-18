"use client";

import React, { useState, useEffect, useRef } from 'react';
import Link from "next/link";

const TopHeader = () => {
  return (
    <div className="w-full bg-[#BAD2FF] border-b border-[#306099] flex items-center px-3 md:px-0 py-2">
      <div className="max-w-[1280px] mx-auto w-full">
        <div className="flex flex-wrap md:justify-center lg:justify-start items-center gap-x-3 gap-y-1 md:gap-x-4">
          <Link href="/aboutus" className="text-[10px] md:text-[12px] font-bold text-[#306099] hover:text-[#1A3459] transition-colors py-0.5 leading-tight">
            About Us
          </Link>
          <span className="text-[#306099] hidden md:inline">|</span>
          <Link href="/contact" className="text-[10px] md:text-[12px] font-bold text-[#306099] hover:text-[#1A3459] transition-colors py-0.5 leading-tight">
            Contact Us
          </Link>
          <span className="text-[#306099] hidden md:inline">|</span>
          <Link href="/sustainabilitypolicy" className="text-[10px] md:text-[12px] font-bold text-[#306099] hover:text-[#1A3459] transition-colors py-0.5 leading-tight">
            Sustainability Statement
          </Link>
          <span className="text-[#306099] hidden md:inline">|</span>
          <Link href="/blog" className="text-[10px] md:text-[12px] font-bold text-[#306099] hover:text-[#1A3459] transition-colors py-0.5 leading-tight">
            Blog
          </Link>
          <span className="text-[#306099] hidden md:inline">|</span>
          <Link href="/admin" className="text-[10px] md:text-[12px] font-bold text-[#306099] hover:text-[#1A3459] transition-colors py-0.5 leading-tight">
            My Account
          </Link>
        </div>
      </div>
    </div>
  );
};

export default TopHeader;

// Add dark mode hover color for better contrast
const darkHoverColor = '#1A3459';
