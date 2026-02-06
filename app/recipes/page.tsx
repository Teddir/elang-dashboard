"use client";

import { useEffect, useState } from "react";
import {
  UtensilsCrossed,
  Clock,
  Flame,
  Users,
  Star,
  Tag as TagIcon,
  ChefHat
} from "lucide-react";
import { cn } from "@/lib/utils";
import { recipeService } from "@/services/dashboardService";
import { Recipe } from "@/types";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { StatsCard } from "@/components/dashboard/stats-card";

export default function RecipesPage() {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [tags, setTags] = useState<string[]>([]);
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [selectedMealType, setSelectedMealType] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [totalRecipes, setTotalRecipes] = useState(0);

  const mealTypes = ["Breakfast", "Lunch", "Dinner", "Snack", "Dessert"];

  useEffect(() => {
    async function fetchInitialData() {
      setLoading(true);
      try {
        const [recipesData, tagsData] = await Promise.all([
          recipeService.getAll(20),
          recipeService.getTags()
        ]);
        setRecipes(recipesData.recipes);
        setTotalRecipes(recipesData.total);
        setTags(tagsData.slice(0, 12)); // Just top 12 tags for UI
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
    try {
      const data = await recipeService.getAll(20);
      setRecipes(data.recipes);
    } catch (error) {
      console.error("Failed to fetch initial recipes", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-primary tracking-tight">Recipe Explorer</h1>
          <p className="text-secondary mt-1">Discover and manage global culinary delights.</p>
        </div>
        <StatsCard
          title="Total Recipes"
          value={totalRecipes}
          icon={ChefHat}
          className="shadow-sm border border-border"
        />
      </div>

      <div className="space-y-6">
        {/* Filters Section */}
        <div className="grid gap-6 md:grid-cols-4">
          <Card className="md:col-span-1">
            <CardHeader className="pb-3 border-b border-border/50">
              <CardTitle className="text-sm uppercase tracking-wider flex items-center gap-2">
                <TagIcon className="h-4 w-4" /> Popular Tags
              </CardTitle>
            </CardHeader>
            <CardContent className="p-3 pt-4">
              <div className="flex flex-wrap gap-2">
                <Button
                  variant={!selectedTag && !selectedMealType ? "primary" : "outline"}
                  size="sm"
                  className="rounded-full text-xs"
                  onClick={resetFilters}
                >
                  All
                </Button>
                {tags.map((tag) => (
                  <Button
                    key={tag}
                    variant={selectedTag === tag ? "primary" : "outline"}
                    size="sm"
                    className="rounded-full text-xs"
                    onClick={() => handleTagFilter(tag)}
                  >
                    {tag}
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="md:col-span-3">
            <CardHeader className="pb-3 border-b border-border/50">
              <CardTitle className="text-sm uppercase tracking-wider flex items-center gap-2">
                <UtensilsCrossed className="h-4 w-4" /> Meal Types
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4">
              <div className="flex flex-wrap gap-4">
                {mealTypes.map((meal) => (
                  <Button
                    key={meal}
                    variant={selectedMealType === meal ? "accent" : "ghost"}
                    className={cn(
                      "flex flex-col h-auto gap-2 py-3 px-6 rounded-xl border-dashed border-2 hover:border-accent hover:bg-accent/5 transition-all text-secondary hover:text-accent",
                      selectedMealType === meal && "border-accent bg-accent/5 text-accent border-solid"
                    )}
                    onClick={() => handleMealTypeFilter(meal)}
                  >
                    <span className="font-semibold">{meal}</span>
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recipes Grid */}
        {loading ? (
          <div className="flex h-[30vh] items-center justify-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent"></div>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {recipes.map((recipe) => (
              <Card key={recipe.id} className="group overflow-hidden flex flex-col h-full border-none shadow-md hover:shadow-xl transition-all duration-300">
                <div className="relative h-48 overflow-hidden">
                  <img
                    src={recipe.image}
                    alt={recipe.name}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                  <div className="absolute top-3 right-3">
                    <Badge className="bg-white/90 text-primary backdrop-blur-sm border-none shadow-sm">
                      <Star className="h-3 w-3 fill-amber-400 text-amber-400 mr-1" />
                      {recipe.rating}
                    </Badge>
                  </div>
                  <div className="absolute bottom-3 left-3 flex gap-1">
                    {recipe.mealType.slice(0, 1).map(m => (
                      <Badge key={m} variant="accent" className="bg-accent text-white">{m}</Badge>
                    ))}
                  </div>
                </div>
                <CardHeader className="p-4 pb-0 flex-1">
                  <CardTitle className="text-lg line-clamp-1 group-hover:text-accent transition-colors">
                    {recipe.name}
                  </CardTitle>
                  <p className="text-xs text-secondary italic mt-1">{recipe.cuisine} Cuisine</p>
                </CardHeader>
                <CardContent className="p-4 pt-4">
                  <div className="grid grid-cols-2 gap-3 text-xs text-secondary">
                    <div className="flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5" />
                      <span>{recipe.prepTimeMinutes + recipe.cookTimeMinutes} mins</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Users className="h-3.5 w-3.5" />
                      <span>{recipe.servings} people</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Flame className="h-3.5 w-3.5" />
                      <span>{recipe.caloriesPerServing} kcal</span>
                    </div>
                    <div className="flex items-center gap-1.5 font-medium">
                      <div className={cn(
                        "h-2 w-2 rounded-full",
                        recipe.difficulty === "Easy" ? "bg-emerald-500" :
                          recipe.difficulty === "Medium" ? "bg-amber-500" : "bg-red-500"
                      )}></div>
                      <span>{recipe.difficulty}</span>
                    </div>
                  </div>
                </CardContent>
                <CardFooter className="p-4 pt-0">
                  <Button variant="outline" className="w-full text-xs">View Full Recipe</Button>
                </CardFooter>
              </Card>
            ))}
            {recipes.length === 0 && (
              <div className="col-span-full h-48 flex flex-col items-center justify-center text-secondary bg-white rounded-xl border border-dashed border-border/50">
                <UtensilsCrossed className="h-10 w-10 mb-2 opacity-20" />
                <p>No recipes found matching your criteria.</p>
                <Button variant="ghost" className="mt-2 text-accent" onClick={resetFilters}>Clear Filters</Button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
