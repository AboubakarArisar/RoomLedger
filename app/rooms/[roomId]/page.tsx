import { RoomPageClient } from "@/components/room-page-client";

type RoomPageProps = {
  params: {
    roomId: string;
  };
};

export default function RoomPage({ params }: RoomPageProps) {
  return <RoomPageClient roomId={params.roomId} />;
}
