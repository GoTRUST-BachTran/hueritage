import { ScrollView } from "react-native";
import { Chip } from "@/components/ui";

interface Filter {
  id: string;
  label: string;
  icon?: string;
}

interface FilterChipsProps {
  filters: Filter[];
  selected: string[];
  onChange: (selected: string[]) => void;
  singleSelect?: boolean;
}

export function FilterChips({
  filters,
  selected,
  onChange,
  singleSelect = false,
}: FilterChipsProps) {
  const toggle = (id: string) => {
    if (singleSelect) {
      onChange([id]);
    } else {
      onChange(
        selected.includes(id)
          ? selected.filter((s) => s !== id)
          : [...selected, id]
      );
    }
  };

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerClassName="gap-2 px-1"
      className="mb-3"
    >
      {filters.map((f) => (
        <Chip
          key={f.id}
          label={f.label}
          icon={f.icon}
          selected={selected.includes(f.id)}
          onPress={() => toggle(f.id)}
        />
      ))}
    </ScrollView>
  );
}
