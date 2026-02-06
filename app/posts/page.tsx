"use client";

import { useEffect, useState } from "react";
import {
  ThumbsUp,
  ThumbsDown,
  Eye,
  User as UserIcon
} from "lucide-react";
import { postService } from "@/services/dashboardService";
import { Post } from "@/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function PostsPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchPosts() {
      try {
        const data = await postService.getAll(20);
        setPosts(data.posts);
      } catch (error) {
        console.error("Failed to fetch posts", error);
      } finally {
        setLoading(false);
      }
    }
    fetchPosts();
  }, []);

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-primary tracking-tight">Community Posts</h1>
        <p className="text-secondary mt-1">Explore user-generated content and platform updates.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {posts.map((post) => (
          <Card key={post.id} className="flex flex-col border-none shadow-md hover:shadow-lg transition-shadow">
            <CardHeader className="pb-2">
              <div className="flex items-center gap-2 mb-2">
                <Badge variant="outline" className="text-[10px] py-0 px-2 uppercase font-bold text-accent border-accent/20 bg-accent/5">
                  ID: {post.id}
                </Badge>
                {post.tags.slice(0, 2).map(tag => (
                  <Badge key={tag} className="text-[10px] py-0 px-2 capitalize bg-secondary/10 text-secondary border-none">
                    #{tag}
                  </Badge>
                ))}
              </div>
              <CardTitle className="text-xl text-primary leading-tight font-bold">{post.title}</CardTitle>
            </CardHeader>
            <CardContent className="flex-1">
              <p className="text-sm text-secondary leading-relaxed line-clamp-3">
                {post.body}
              </p>

              <div className="mt-6 pt-6 border-t border-border/50 flex items-center justify-between">
                <div className="flex items-center gap-4 text-xs text-secondary">
                  <div className="flex items-center gap-1">
                    <ThumbsUp className="h-3.5 w-3.5 text-emerald-500" />
                    <span>{post.reactions.likes}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <ThumbsDown className="h-3.5 w-3.5 text-red-500" />
                    <span>{post.reactions.dislikes}</span>
                  </div>
                  <div className="flex items-center gap-1 ml-2">
                    <Eye className="h-3.5 w-3.5 text-blue-500" />
                    <span>{post.views} views</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <div className="h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center">
                    <UserIcon className="h-3 w-3 text-primary" />
                  </div>
                  <span className="text-xs font-medium text-primary">User {post.userId}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
