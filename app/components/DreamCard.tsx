import React from "react";
import { View, Text, Pressable } from "react-native";
import { Link } from "expo-router";

export default function DreamCard({ dream }: { dream: any }) {
  return (
    <Link href={{ pathname: "/analyze", params: { id: dream.id } }} asChild>
      <Pressable style={{ backgroundColor: "#151528", padding: 12, borderRadius: 12 }}>
        <Text style={{ color: "#9CA0FF", marginBottom: 4 }}>
          {new Date(dream.createdAt).toLocaleString()}
        </Text>
        <Text numberOfLines={3} style={{ color: "#EDEDF7", lineHeight: 22 }}>{dream.text}</Text>
      </Pressable>
    </Link>
  );
}
