"use client";

import { useEffect, useState, useMemo } from "react";
import {
  UtensilsCrossed,
  Clock,
  Flame,
  Users,
  Star,
  Tag as TagIcon,
  ChefHat,
  ChevronRight,
  Search,
  RotateCcw
} from "lucide-react";
import { cn } from "@/lib/utils";
import { recipeService } from "@/services/dashboardService";
import { Recipe } from "@/types";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { StatsCard } from "@/components/dashboard/stats-card";
import Image from "next/image";

export default function RecipesPage() {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [tags, setTags] = useState<string[]>([]);
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [selectedMealType, setSelectedMealType] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [totalRecipes, setTotalRecipes] = useState(0);

  const mealTypes = ["Breakfast", "Lunch", "Dinner", "Snack", "Dessert"];

  useEffect(() => {
    async function fetchInitialData() {
      setLoading(true);
      try {
        const [recipesData, tagsData] = await Promise.all([
          recipeService.getAll(30),
          recipeService.getTags()
        ]);
        setRecipes(recipesData.recipes);
        setTotalRecipes(recipesData.total);
        setTags(tagsData.slice(0, 12));
      } catch (error) {
        console.error("Failed to fetch recipes", error);
      } finally {
        setLoading(false);
      }
    }
    fetchInitialData();
  }, []);

  const handleTagFilter = async (tag: string) => {
    setLoading(true);
    setSelectedTag(tag);
    setSelectedMealType(null);
    setSearchQuery("");
    try {
      const data = await recipeService.getByTag(tag);
      setRecipes(data.recipes);
    } catch (error) {
      console.error("Failed to fetch recipes by tag", error);
    } finally {
      setLoading(false);
    }
  };

  const handleMealTypeFilter = async (meal: string) => {
    setLoading(true);
    setSelectedMealType(meal);
    setSelectedTag(null);
    setSearchQuery("");
    try {
      const data = await recipeService.getByMealType(meal);
      setRecipes(data.recipes);
    } catch (error) {
      console.error("Failed to fetch recipes by meal type", error);
    } finally {
      setLoading(false);
    }
  };

  const resetFilters = async () => {
    setLoading(true);
    setSelectedTag(null);
    setSelectedMealType(null);
    setSearchQuery("");
    try {
      const data = await recipeService.getAll(20);
      setRecipes(data.recipes);
    } catch (error) {
      console.error("Failed to fetch initial recipes", error);
    } finally {
      setLoading(false);
    }
  };

  const filteredRecipes = useMemo(() => {
    if (!searchQuery) return recipes;
    return recipes.filter(r =>
      r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.cuisine.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()))
    );
  }, [recipes, searchQuery]);

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-4xl font-black text-primary tracking-tight italic uppercase">Recipe Explorer</h1>
          <p className="text-secondary font-medium mt-1">Discovering global culinary masterclasses and secret ingredients.</p>
        </div>
        <StatsCard
          title="Total Catalog"
          value={totalRecipes}
          icon={ChefHat}
          className="shadow-xl bg-accent text-white border-none"
        />
      </div>

      <div className="space-y-8">
        <div className="grid gap-6 md:grid-cols-4">
          <Card className="md:col-span-1 border-none shadow-lg overflow-hidden bg-card">
            <CardHeader className="pb-4 border-b border-border/50 bg-card/50">
              <CardTitle className="text-[10px] font-black uppercase tracking-[0.2em] flex items-center justify-between text-secondary">
                <div className="flex items-center gap-2">
                  <TagIcon className="h-4 w-4" /> Attributes
                </div>
                {(selectedTag || selectedMealType) && (
                  <Button variant="ghost" size="icon" className="h-6 w-6 text-accent" onClick={resetFilters}>
                    <RotateCcw className="h-3 w-3" />
                  </Button>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 space-y-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-secondary opacity-50" />
                <Input
                  placeholder="Seach by name..."
                  className="pl-10 h-9 text-xs rounded-xl bg-muted/50 border-none focus-visible:ring-accent"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <div className="flex flex-wrap gap-2">
                {tags.map((tag) => (
                  <Button
                    key={tag}
                    variant={selectedTag === tag ? "primary" : "outline"}
                    size="sm"
                    className={cn(
                      "rounded-xl text-[9px] font-black uppercase h-7 px-3 transition-all",
                      selectedTag === tag ? "shadow-md shadow-primary/20" : "border-border/50 text-secondary hover:text-primary"
                    )}
                    onClick={() => handleTagFilter(tag)}
                  >
                    {tag}
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="md:col-span-3 border-none shadow-lg overflow-hidden bg-card">
            <CardHeader className="pb-4 border-b border-border/50 bg-card/50">
              <CardTitle className="text-[10px] font-black uppercase tracking-[0.2em] flex items-center gap-2 text-secondary">
                <UtensilsCrossed className="h-4 w-4" /> Meal Categories
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4">
              <div className="flex flex-wrap gap-4">
                {mealTypes.map((meal) => (
                  <Button
                    key={meal}
                    variant={selectedMealType === meal ? "accent" : "ghost"}
                    className={cn(
                      "flex flex-col h-auto gap-2 py-4 px-8 rounded-2xl border-2 border-dashed border-border/50 hover:border-accent hover:bg-accent/5 transition-all text-secondary hover:text-accent",
                      selectedMealType === meal && "border-solid border-accent bg-accent/5 text-accent shadow-lg shadow-accent/10"
                    )}
                    onClick={() => handleMealTypeFilter(meal)}
                  >
                    <span className="font-black text-sm uppercase tracking-wider">{meal}</span>
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="h-[400px] rounded-2xl bg-muted animate-pulse border border-border/50"></div>
            ))}
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 pb-12">
            {filteredRecipes.map((recipe) => (
              <Card key={recipe.id} className="group overflow-hidden flex flex-col h-full border-none shadow-lg hover:shadow-2xl transition-all duration-500 rounded-2xl bg-card">
                <div className="relative h-56 overflow-hidden">
                  <Image
                    src={recipe.image}
                    alt={recipe.name}
                    fill
                    className="object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className="absolute top-4 right-4">
                    <Badge className="bg-card text-primary rounded-xl border border-border/50 shadow-xl font-black py-1 px-3 backdrop-blur-md">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400 mr-1.5" />
                      {recipe.rating}
                    </Badge>
                  </div>
                  <div className="absolute bottom-4 left-4 flex gap-2">
                    {recipe.mealType.slice(0, 1).map(m => (
                      <Badge key={m} className="bg-accent text-white border-none font-black uppercase text-[10px] tracking-wider py-1 px-3 rounded-lg shadow-lg">
                        {m}
                      </Badge>
                    ))}
                  </div>
                </div>
                <CardHeader className="p-6 pb-0 flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-[10px] font-black uppercase tracking-widest text-accent">{recipe.cuisine}</span>
                    <span className="h-1 w-1 rounded-full bg-border"></span>
                    <span className="text-[10px] font-bold text-secondary uppercase tracking-widest">Recipe #{recipe.id}</span>
                  </div>
                  <CardTitle className="text-xl font-black text-primary leading-snug group-hover:text-accent transition-colors">
                    {recipe.name}
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6 pt-6">
                  <div className="grid grid-cols-2 gap-y-4 gap-x-6">
                    <div className="flex items-center gap-2.5">
                      <div className="h-8 w-8 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 flex items-center justify-center text-emerald-600">
                        <Clock className="h-4 w-4" />
                      </div>
                      <div className="flex flex-col">
                        <span className="text-[9px] font-black uppercase text-secondary">Duration</span>
                        <span className="text-xs font-bold text-primary">{recipe.prepTimeMinutes + recipe.cookTimeMinutes} Mins</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <div className="h-8 w-8 rounded-lg bg-blue-50 dark:bg-blue-500/10 flex items-center justify-center text-blue-600">
                        <Users className="h-4 w-4" />
                      </div>
                      <div className="flex flex-col">
                        <span className="text-[9px] font-black uppercase text-secondary">Servings</span>
                        <span className="text-xs font-bold text-primary">{recipe.servings} People</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <div className="h-8 w-8 rounded-lg bg-rose-50 dark:bg-rose-500/10 flex items-center justify-center text-rose-600">
                        <Flame className="h-4 w-4" />
                      </div>
                      <div className="flex flex-col">
                        <span className="text-[9px] font-black uppercase text-secondary">Calories</span>
                        <span className="text-xs font-bold text-primary">{recipe.caloriesPerServing} Kcal</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <div className={cn(
                        "h-8 w-8 rounded-lg flex items-center justify-center",
                        recipe.difficulty === "Easy" ? "bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600" :
                          recipe.difficulty === "Medium" ? "bg-amber-50 dark:bg-amber-500/10 text-amber-600" : "bg-red-50 dark:bg-red-500/10 text-red-600"
                      )}>
                        <ChefHat className="h-4 w-4" />
                      </div>
                      <div className="flex flex-col">
                        <span className="text-[9px] font-black uppercase text-secondary">Level</span>
                        <span className="text-xs font-bold text-primary">{recipe.difficulty}</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
                <CardFooter className="p-6 pt-0">
                  <Button variant="outline" className="w-full h-11 rounded-xl font-black uppercase text-[10px] tracking-widest border-border/50 group-hover:bg-primary group-hover:text-primary-foreground group-hover:border-primary transition-all gap-2">
                    Master This Dish <ChevronRight className="h-4 w-4" />
                  </Button>
                </CardFooter>
              </Card>
            ))}
            {filteredRecipes.length === 0 && (
              <div className="col-span-full h-96 flex flex-col items-center justify-center gap-4 bg-muted/40 rounded-3xl border-2 border-dashed border-border/50">
                <UtensilsCrossed className="h-16 w-16 text-border opacity-20" />
                <div className="text-center">
                  <p className="font-black text-2xl text-primary">No Recipes Found</p>
                  <p className="text-secondary font-medium">Try adjusting your filters or search to find more culinary inspiration.</p>
                </div>
                <Button variant="primary" className="mt-4 rounded-xl px-8 h-12 uppercase font-black text-xs tracking-widest" onClick={resetFilters}>Reset Filters</Button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
