"use client";

import { useEffect, useState, useMemo } from "react";
import {
  MessageSquare,
  ThumbsUp,
  Eye,
  Share2,
  Bookmark,
  User as UserIcon,
  Search,
  LayoutGrid,
  Table as TableIcon,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  MoreVertical
} from "lucide-react";
import { postService } from "@/services/dashboardService";
import { Post } from "@/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const ITEMS_PER_PAGE = 6;

export default function PostsPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'table' | 'list'>('list');
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    async function fetchPosts() {
      setLoading(true);
      try {
        const data = await postService.getAll(50, 0);
        setPosts(data.posts);
      } catch (error) {
        console.error("Failed to fetch posts", error);
      } finally {
        setLoading(false);
      }
    }
    fetchPosts();
  }, []);

  const filteredPosts = useMemo(() => {
    if (!searchQuery) return posts;
    const q = searchQuery.toLowerCase();
    return posts.filter(p =>
      p.title.toLowerCase().includes(q) ||
      p.body.toLowerCase().includes(q) ||
      p.tags.some(t => t.toLowerCase().includes(q))
    );
  }, [posts, searchQuery]);

  const paginatedPosts = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredPosts.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredPosts, currentPage]);

  const totalPages = Math.ceil(filteredPosts.length / ITEMS_PER_PAGE);

  if (loading && posts.length === 0) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-black text-primary tracking-tight">Community Forum</h1>
          <p className="text-secondary font-medium">Monitoring global engagement and discussion sentiment.</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-secondary opacity-50" />
            <Input
              placeholder="Search discussions..."
              className="pl-10 h-10 w-64 rounded-xl bg-card border-border/50 focus-visible:ring-accent"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
            />
          </div>
          <div className="flex bg-muted p-1 rounded-xl border border-border/50">
            <Button
              variant={viewMode === 'table' ? 'primary' : 'ghost'}
              size="sm"
              className="px-4 font-bold rounded-lg h-8"
              onClick={() => setViewMode('table')}
            >
              <TableIcon className="h-4 w-4 mr-2" /> Table
            </Button>
            <Button
              variant={viewMode === 'list' ? 'primary' : 'ghost'}
              size="sm"
              className="px-4 font-bold rounded-lg h-8"
              onClick={() => setViewMode('list')}
            >
              <LayoutGrid className="h-4 w-4 mr-2" /> Grid
            </Button>
          </div>
        </div>
      </div>

      {viewMode === 'table' ? (
        <Card className="border-none shadow-xl overflow-hidden bg-card transition-all duration-300">
          <CardContent className="p-0">
            <Table className="min-w-[800px]">
              <TableHeader>
                <TableRow className="bg-background/50 border-border/40 hover:bg-transparent">
                  <TableHead className="pl-6 font-black uppercase text-[10px] tracking-widest text-secondary">Author</TableHead>
                  <TableHead className="font-black uppercase text-[10px] tracking-widest text-secondary">Discussion Title</TableHead>
                  <TableHead className="font-black uppercase text-[10px] tracking-widest text-secondary">Tags</TableHead>
                  <TableHead className="font-black uppercase text-[10px] tracking-widest text-secondary">Engagement</TableHead>
                  <TableHead className="text-right pr-6 font-black uppercase text-[10px] tracking-widest text-secondary">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedPosts.map((post) => (
                  <TableRow key={post.id} className="hover:bg-muted/30 border-border/40 transition-colors">
                    <TableCell className="pl-6">
                      <div className="flex items-center gap-3">
                        <div className="h-9 w-9 rounded-full bg-primary/5 flex items-center justify-center border border-border">
                          <UserIcon className="h-4 w-4 text-secondary" />
                        </div>
                        <span className="text-sm font-bold text-primary">User #{post.userId}</span>
                      </div>
                    </TableCell>
                    <TableCell className="max-w-md">
                      <p className="font-black text-primary truncate">{post.title}</p>
                      <p className="text-[10px] text-secondary font-medium tracking-wide mt-0.5 truncate uppercase">{post.body.slice(0, 60)}...</p>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        {post.tags.slice(0, 2).map((tag) => (
                          <Badge key={tag} className="bg-muted text-secondary border-none font-black text-[9px] uppercase h-5">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-4 text-xs font-bold text-secondary">
                        <div className="flex items-center gap-1.5">
                          <ThumbsUp className="h-3 w-3 text-emerald-500" /> {post.reactions.likes}
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Eye className="h-3 w-3 text-blue-500" /> {post.views}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-right pr-6">
                      <Button variant="ghost" size="icon" className="hover:bg-accent/5">
                        <MoreVertical className="h-4 w-4 text-secondary" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 pb-12">
          {paginatedPosts.map((post) => (
            <Card key={post.id} className="group relative border-none shadow-lg hover:shadow-2xl transition-all duration-500 rounded-3xl overflow-hidden bg-card flex flex-col h-full">
              <CardHeader className="p-8 pb-4">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-2xl bg-primary/5 flex items-center justify-center text-primary group-hover:bg-accent group-hover:text-white transition-all duration-500 shadow-inner">
                      <MessageSquare className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-[10px] font-black text-secondary tracking-widest uppercase opacity-70">Discussion Topic</p>
                      <p className="text-sm font-bold text-primary">Ref #{post.id}</p>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full">
                      <Bookmark className="h-4 w-4 text-secondary group-hover:text-accent transition-colors" />
                    </Button>
                  </div>
                </div>
                <CardTitle className="text-xl font-black text-primary leading-tight group-hover:text-accent transition-colors duration-300">
                  {post.title}
                </CardTitle>
              </CardHeader>
              <CardContent className="px-8 pb-8 flex-1 flex flex-col">
                <p className="text-sm text-secondary font-medium leading-relaxed flex-1 opacity-80">
                  {post.body.slice(0, 120)}...
                </p>
                <div className="flex flex-wrap gap-2 mt-6">
                  {post.tags.map(tag => (
                    <Badge key={tag} className="bg-primary/5 text-primary border-none rounded-lg px-2 py-0.5 text-[9px] font-black uppercase tracking-wider group-hover:bg-accent group-hover:text-white transition-colors">
                      {tag}
                    </Badge>
                  ))}
                </div>
                <div className="flex items-center justify-between mt-8 pt-6 border-t border-border/50">
                  <div className="flex items-center gap-6">
                    <div className="flex items-center gap-1.5 group/reaction cursor-pointer">
                      <div className="h-8 w-8 rounded-full bg-emerald-50 dark:bg-emerald-500/10 flex items-center justify-center text-emerald-600 group-hover/reaction:bg-emerald-500 group-hover/reaction:text-white transition-all">
                        <ThumbsUp className="h-4 w-4" />
                      </div>
                      <span className="text-xs font-black text-primary">{post.reactions.likes}</span>
                    </div>
                    <div className="flex items-center gap-1.5 group/reaction cursor-pointer">
                      <div className="h-8 w-8 rounded-full bg-blue-50 dark:bg-blue-500/10 flex items-center justify-center text-blue-600 group-hover/reaction:bg-blue-500 group-hover/reaction:text-white transition-all">
                        <Eye className="h-4 w-4" />
                      </div>
                      <span className="text-xs font-black text-primary">{post.views}</span>
                    </div>
                  </div>
                  <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full hover:bg-primary/5">
                    <Share2 className="h-4 w-4 text-secondary" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {paginatedPosts.length === 0 && (
        <div className="flex flex-col items-center justify-center p-20 bg-card rounded-3xl border-2 border-dashed border-border/50 text-center animate-in zoom-in-95">
          <LayoutGrid className="h-16 w-16 text-secondary opacity-20 mb-4" />
          <h3 className="text-xl font-black text-primary">No discussions found</h3>
          <p className="text-secondary font-medium">Try searching for a different keyword or tag.</p>
          <Button variant="outline" className="mt-6 rounded-xl font-black h-11 px-8 uppercase text-xs" onClick={() => setSearchQuery("")}>Clear Search</Button>
        </div>
      )}

      <div className="flex flex-col sm:flex-row items-center justify-between p-6 rounded-2xl bg-card border border-border/50 shadow-lg transition-all duration-300">
        <div className="flex sm:items-center gap-4 sm:gap-6 mb-4 sm:mb-0">
          <div className="flex flex-col">
            <span className="text-[10px] font-black text-secondary uppercase tracking-[0.1em] opacity-60">Communication Logs</span>
            <span className="text-sm font-bold text-primary">Showing {Math.min(currentPage * ITEMS_PER_PAGE, filteredPosts.length)} / {filteredPosts.length}</span>
          </div>
          <div className="h-8 w-px bg-border hidden sm:block"></div>
          <div className="flex flex-col">
            <span className="text-[10px] font-black text-secondary uppercase tracking-[0.1em] opacity-60 text-blue-500">Engagement</span>
            <div className="flex items-center gap-1.5 mt-0.5">
              <TrendingUp className="h-3 w-3 text-emerald-500" />
              <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-tighter">High Velocity</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            className="h-9 px-3 border-border/50 font-bold gap-2 text-secondary transition-colors"
            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
            disabled={currentPage === 1}
          >
            <ChevronLeft className="h-4 w-4" /> <span className="hidden sm:inline">Prev</span>
          </Button>
          <div className="flex items-center gap-1 bg-muted p-1 rounded-lg">
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              const pageNum = i + 1;
              return (
                <Button
                  key={pageNum}
                  variant={currentPage === pageNum ? "primary" : "ghost"}
                  size="sm"
                  className="h-7 min-w-[28px] p-0 font-black text-xs"
                  onClick={() => setCurrentPage(pageNum)}
                >
                  {pageNum}
                </Button>
              );
            })}
          </div>
          <Button
            variant="outline"
            size="sm"
            className="h-9 px-3 border-border/50 font-bold gap-2 text-secondary transition-colors"
            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages || totalPages === 0}
          >
            <span className="hidden sm:inline">Next</span> <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
