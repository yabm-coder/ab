"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/Button";

export function FollowButton({
  username,
  authenticated,
  initiallyFollowing,
}: {
  username: string;
  authenticated: boolean;
  initiallyFollowing: boolean;
}) {
  const router = useRouter();
  const [following, setFollowing] = useState(initiallyFollowing);
  const [loading, setLoading] = useState(false);

  async function toggle() {
    if (!authenticated) {
      router.push(`/login?callbackUrl=/profile/${username}`);
      return;
    }
    setLoading(true);
    const res = await fetch(`/api/users/${username}/follow`, { method: "POST" });
    setLoading(false);
    if (res.ok) {
      const data = await res.json();
      setFollowing(data.following);
      router.refresh();
    }
  }

  return (
    <Button variant={following ? "secondary" : "primary"} size="sm" onClick={toggle} disabled={loading}>
      {following ? "Following" : "Follow"}
    </Button>
  );
}
