import { TrendingItem } from "@/lib/trending"
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card"
import Link from "next/link"

const RightTrending = ({items}:{items:TrendingItem[]}) => {
  return (
    <Card className="border-border bg-card">
        <CardHeader className="pb-2">
            <CardTitle className="text-base">Trending Today</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 pt-0">
            {items.map((item) => (
                <div
                key={item.rank}
                className="flex gap-3 text-sm"
                >
                    <span className="font-mono text-lg font-semibold text-muted-foreground">
                        #{item.rank}
                    </span>
                    <div className="min-w-0 flex-1"> 
                        <p className="font-medium leading-snug text-foreground">
                            {item.title}
                        </p>
                        <p className="text-xs text-muted-foreground">
                            {item.postCount} posts
                        </p>
                    </div>
                </div>
            ))}
            <Link
            href={"/?sort=hot"}
            className="inline-block text-xs font-medium text-orange-500 hover:text-primary"
            >
            View all
            </Link>
        </CardContent>
    </Card>
  )
}

export default RightTrending