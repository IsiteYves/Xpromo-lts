"use client";

import { BreadCrumbCustom } from "@/components/BreadCrumpCustom";
import PageWrapper from "@/components/PageWrapper";
import Link from "next/link";
import Image from "next/image";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import { Input } from "@/components/ui/input";

interface Collection {
  _id: string;
  name: string;
  slug: string;
  image?: {
    url: string;
    altText?: string;
  };
}

export default function AllCollectionsPage() {
  const [collections, setCollections] = useState<Collection[]>([]);
  const [allCollections, setAllCollections] = useState<Collection[]>([]);
  const [paginatedCollections, setPaginatedCollections] = useState<Collection[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [limit] = useState(20);
  const [searchTerm, setSearchTerm] = useState("");
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    const fetchAllCollections = async () => {
      try {
        const response = await fetch(`/api/categories?isActive=true&limit=1000`);
        if (response.ok) {
          const data = await response.json();
          const normalized = Array.isArray(data) ? data : Array.isArray(data?.categories) ? data.categories : [];
          setAllCollections(normalized);
        }
      } catch (error) {
        console.error('Error fetching all collections:', error);
      }
    };
    fetchAllCollections();
  }, []);

  useEffect(() => {
    const fetchCollections = async () => {
      if (isSearching) return;
      try {
        setIsLoading(true);
        const params = new URLSearchParams();
        params.set('page', currentPage.toString());
        params.set('limit', limit.toString());
        params.set('isActive', 'true');
        params.set('skipCounts', 'true');

        const response = await fetch(`/api/categories?${params.toString()}`);
        if (!response.ok) {
          throw new Error('Failed to fetch collections');
        }
        const data = await response.json();
        const normalized = Array.isArray(data) ? data : Array.isArray(data?.categories) ? data.categories : [];

        setPaginatedCollections(normalized);
        setCollections(normalized);
        if (data.pagination) {
          setTotalPages(data.pagination.pages);
          setTotalCount(data.pagination.total);
        } else {
          setTotalPages(1);
          setTotalCount(normalized.length);
        }
      } catch (error) {
        console.error('Error fetching collections:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchCollections();
  }, [currentPage, limit, isSearching]);

  useEffect(() => {
    if (searchTerm.trim()) {
      setIsSearching(true);
      const filtered = allCollections.filter(collection =>
        collection.name.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setCollections(filtered);
    } else {
      setIsSearching(false);
      setCollections(paginatedCollections);
    }
  }, [searchTerm, allCollections, paginatedCollections]);

  return (
    <PageWrapper>
      <div className="max-w-7xl mx-auto py-8">
        <BreadCrumbCustom
          currentPage={"Collections"}
          previousPages={[{ name: "Home", url: "/" }]}
        />
        <div className="mt-8">
          <h1 className="text-4xl font-bold text-center mb-8">
            All Collections
          </h1>

          <div className="max-w-md mx-auto mb-8">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5 z-10" />
              <Input
                type="text"
                placeholder="Search collections by name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-3 w-full text-base border-2 focus:border-orange-500"
              />
            </div>
            {searchTerm.trim() && (
              <div className="mt-2 text-sm text-muted-foreground text-center">
                {collections.length} {collections.length === 1 ? 'collection' : 'collections'} found
              </div>
            )}
          </div>

          {isLoading ? (
            <div className="flex justify-center items-center py-16">
              <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto mb-4"></div>
                <p className="text-muted-foreground">Loading collections...</p>
              </div>
            </div>
          ) : collections.length > 0 ? (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
                {collections.map((collection: Collection) => (
                  <Link
                    key={collection._id}
                    href={`/categories/${collection.slug}`}
                    className="group block"
                  >
                    <div className="aspect-square relative w-full border rounded-lg overflow-hidden mb-2 transition-transform duration-300 group-hover:scale-105">
                      <Image
                        src={collection.image?.url || '/placeholder.svg'}
                        alt={collection.name}
                        fill
                        className="object-cover"
                        sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, 20vw"
                        unoptimized
                      />
                    </div>
                    <h3 className="text-center font-semibold text-lg group-hover:text-orange-500 transition-colors">
                      {collection.name}
                    </h3>
                  </Link>
                ))}
              </div>

              {!isLoading && collections.length > 0 && !searchTerm.trim() && (
                <div className="mt-8 flex flex-col items-center gap-4">
                  <div className="text-sm text-muted-foreground">
                    Showing {(currentPage - 1) * limit + 1} to {Math.min(currentPage * limit, totalCount)} of {totalCount} collections
                  </div>
                  {totalPages > 1 && (
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                        disabled={currentPage === 1}
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </Button>
                      {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                        let pageNum: number;
                        if (totalPages <= 5) {
                          pageNum = i + 1;
                        } else if (currentPage <= 3) {
                          pageNum = i + 1;
                        } else if (currentPage >= totalPages - 2) {
                          pageNum = totalPages - 4 + i;
                        } else {
                          pageNum = currentPage - 2 + i;
                        }
                        return (
                          <Button
                            key={pageNum}
                            variant={currentPage === pageNum ? "default" : "outline"}
                            size="sm"
                            onClick={() => setCurrentPage(pageNum)}
                          >
                            {pageNum}
                          </Button>
                        );
                      })}
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                        disabled={currentPage === totalPages}
                      >
                        <ChevronRight className="h-4 w-4" />
                      </Button>
                    </div>
                  )}
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-16">
              <p className="text-muted-foreground text-lg mb-2">
                {searchTerm.trim()
                  ? `No collections found matching "${searchTerm}"`
                  : "No collections have been created yet."}
              </p>
              {searchTerm.trim() && (
                <Button
                  variant="outline"
                  onClick={() => setSearchTerm("")}
                  className="mt-4"
                >
                  Clear search
                </Button>
              )}
            </div>
          )}
        </div>
      </div>
    </PageWrapper>
  );
}