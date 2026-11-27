'use client'
import { User } from "@/lib/types"
import { UserAvatar } from "@neondatabase/auth/react"
import { Textarea } from "../ui/textarea"
import { Button } from "../ui/button"
import { useRef, useState, useTransition } from "react"
import { createCommentAction } from "@/lib/actions/comments"
import { useRouter } from "next/navigation"


const CommentComposer = ({
    postId,
    user,
    parentId=null,
    placeHolder = 'Add Comment...',
    compact=false
}:{
    postId:string,
    user:User,
    parentId?:string | null,
    placeHolder?:string,
    compact?:boolean
}) => {
    const formRef = useRef(null);
    const [error, setError] = useState<string | null>(null);
    const [pending, startTransition] = useTransition();
    const router = useRouter();
    async function handleSubmit(e:React.FormEvent<HTMLFormElement>){
        e.preventDefault()
        setError(null)
        const form = e.currentTarget;
        const formData = new FormData(form);
        startTransition(async()=>{
           const res = await createCommentAction(null,formData);
           if(res?.error){
            setError(res.error);
            return
           }
           form.reset();
           router.refresh();
        })
    }
  return (
    <form ref={formRef} onSubmit={handleSubmit} className="flex gap-3">
        <input 
        type='hidden' 
        name='postId' 
        value={postId}/>
        <input 
        type='hidden' 
        name='parentId' 
        value={parentId ?? ''}/>
        <UserAvatar user={user} size={compact ? 'sm' : 'default'} className="mt-1 shrink-0"/>
        <div className="min-w-0 flex-1 space-y-2">
            <Textarea
            name='body'
            required
            placeholder={placeHolder}
            rows={compact ? 2 :3}
            className="min-h-0 w-full resize-y border-border bg-card text-sm"
            />
            {error && <p className="text-xs text-destructive" role="alert">{error}</p>}
            <Button
            type="submit"
            size={'sm'}
            disabled={pending}
            className={'bg-orange-600 text-white border border-border mt-1'}
            >
                {pending ? 'Posting...' : parentId ? 'Reply' : 'Comment'}
            </Button>
        </div>
    </form>
  )
}

export default CommentComposer