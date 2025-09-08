// ...existing imports
import TagPills from "./TagPills";

export default function AnalysisView({ analysis }: { analysis: any }) {
  if (!analysis) {
    return <Text style={{ color: "#8F90A6", marginTop: 16 }}>No analysis yet.</Text>;
  }
  return (
    <View style={{ marginTop: 20, gap: 12 }}>
      <Text style={{ color: "#fff", fontSize: 20, fontWeight: "700" }}>Interpretation</Text>
      <Text style={{ color: "#EDEDF7", lineHeight: 22 }}>{analysis.summary}</Text>

      <Text style={{ color: "#fff", fontSize: 18, fontWeight: "700", marginTop: 8 }}>Themes</Text>
      <TagPills tags={analysis.themes ?? []} />

      <Text style={{ color: "#fff", fontSize: 18, fontWeight: "700", marginTop: 8 }}>Emotions</Text>
      <TagPills tags={analysis.emotions ?? []} />

      {/* ✅ NEW */}
      {analysis.keywords?.length ? (
        <>
          <Text style={{ color: "#fff", fontSize: 18, fontWeight: "700", marginTop: 8 }}>Keywords</Text>
          <TagPills tags={analysis.keywords} />
        </>
      ) : null}

      {analysis.advice?.length ? (
        <>
          <Text style={{ color: "#fff", fontSize: 18, fontWeight: "700", marginTop: 8 }}>Advice</Text>
          <Text style={{ color: "#EDEDF7", lineHeight: 22 }}>{analysis.advice}</Text>
        </>
      ) : null}
    </View>
  );
}
