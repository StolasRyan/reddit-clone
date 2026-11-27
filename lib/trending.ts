export type TrendingItem = {
    rank: number;
    title: string;
    postCount: string;
}

export function getTrendingToday(){
    return [
        {rank:1, title: "OpenAI announce GPT-5", postCount:"12.4k"},
        {rank:2, title: "Next.js 16 patterns", postCount:"8.2k"},
        {rank:3, title: "Grow your community", postCount:"5.1k"},
        {rank:4, title: "Claude Code new features", postCount:"3.4k"},
        {rank:5, title: "Partial Pre Render in Next.js", postCount:"2.6k"},
    ]
}