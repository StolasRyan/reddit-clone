"use client";

import { createPostAction } from "@/lib/actions/posts";
import { useActionState } from "react";
import { Label } from "../ui/label";
import { Input } from "../ui/input";
import { Textarea } from "../ui/textarea";
import { Button } from "../ui/button";

const SubmitPostForm = () => {
  const [state, action, pending] = useActionState(createPostAction, null);
  return (
    <form action={action} className="space-y-4 mt-5">
      <div className="space-y-2">
        <Label htmlFor="title">Title</Label>
        <Input
          type="text"
          name="title"
          id="title"
          required
          minLength={4}
          placeholder="Whats on your's mind?"
          className="h-10"
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="body">Body</Label>
        <Textarea
          name="body"
          id="body"
          rows={8}
          placeholder="Optional details, links or context..."
          className="border-border bg-card"
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="tags">Tags</Label>
        <Input
          name="tags"
          id="tags"
          placeholder="webdev, react, nextjs"
          className="h-10"
        />
        <p className="text-xs text-muted-foreground">Comma separated. Defaults to #webdev if left empty</p>
      </div>
      {state?.error && (
        <div className="alert alert-error text-sm">
          <span>{state.error}</span>
        </div>
      )}
      <Button type="submit" disabled={pending} className="bg-orange-600 text-primary">
        {pending ? "Publishing..." : "Publish Post"}
      </Button>
    </form>
  );
};

export default SubmitPostForm;
