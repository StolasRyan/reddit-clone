import { Comment, User } from "./types";

export type EnrichedCommentNode = {
  id: string;
  postId: string;
  parentId: string | null;
  body: string;
  createdAt: string;
  authorId: string;
  author: User;
  score: number;
  userVote: -1 | 0 | 1;
  children: EnrichedCommentNode[];
};

export type EnrichedCommentRow = Comment & {
author: User;
score: number;
userVote: -1 | 0 | 1;
}

export function nestCommentRows(flat: EnrichedCommentRow[]):EnrichedCommentNode[]{
    const map = new Map<string, EnrichedCommentNode>();
    for(const comment of flat){
        map.set(comment.id,{
            id: comment.id,
            postId: comment.postId,
            parentId: comment.parentId,
            body: comment.body,
            createdAt: comment.createdAt,
            authorId: comment.authorId,
            author: comment.author,
            score: comment.score,
            userVote: comment.userVote,
            children: [],
        })
    };

    const roots: EnrichedCommentNode[] = [];
    for(const c of flat){
        const node = map.get(c.id);
        if(!node) continue;
        if(c.parentId && map.has(c.parentId)){
            map.get(c.parentId)?.children.push(node);
        }else{
            roots.push(node)
        }
    }

    const sortCh = (nodes: EnrichedCommentNode[])=>{
        nodes.sort((a,b)=>{
            return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
        })

        for(const node of nodes){
            sortCh(node.children);
        }
    };

    sortCh(roots);
    return roots;
}