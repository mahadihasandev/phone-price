import { StyleSheet, View } from "react-native";

import { AppCard, AppIcon, AppText, type AppIconName } from "@/components/shared";
import { PoppinsFonts, Spacing } from "@/constants/theme";
import type { PhoneSpecs } from "@/features/phones/types";
import { useResolvedColorScheme } from "@/hooks/use-resolved-color-scheme";
import { useTheme } from "@/hooks/use-theme";

export interface PhoneSpecsSectionProps {
  specs: PhoneSpecs;
  detailedSpecification: string;
}

interface QuickHighlightTile {
  label: string;
  value: string;
  icon: AppIconName;
}

interface SpecRowItem {
  label: string | null;
  value: string;
}

interface SpecCategoryGroup {
  title: string;
  icon: AppIconName;
  rows: SpecRowItem[];
}

function getSectionIcon(sectionTitle: string): AppIconName {
  const key = sectionTitle.toUpperCase();

  if (key.includes("NETWORK") || key.includes("COMMS")) {
    return { ios: "antenna.radiowaves.left.and.right", android: "cell_tower", web: "cell_tower" };
  }
  if (key.includes("LAUNCH")) {
    return { ios: "calendar", android: "event", web: "event" };
  }
  if (key.includes("BODY")) {
    return { ios: "iphone", android: "smartphone", web: "smartphone" };
  }
  if (key.includes("DISPLAY")) {
    return { ios: "rectangle.inset.filled", android: "stay_current_portrait", web: "stay_current_portrait" };
  }
  if (key.includes("PLATFORM")) {
    return { ios: "cpu", android: "developer_board", web: "developer_board" };
  }
  if (key.includes("MEMORY")) {
    return { ios: "memorychip", android: "memory", web: "memory" };
  }
  if (key.includes("CAMERA SENSORS")) {
    return { ios: "camera.aperture", android: "camera", web: "camera" };
  }
  if (key.includes("CAMERA")) {
    return { ios: "camera.fill", android: "photo_camera", web: "photo_camera" };
  }
  if (key.includes("SOUND")) {
    return { ios: "speaker.wave.2.fill", android: "volume_up", web: "volume_up" };
  }
  if (key.includes("BATTERY")) {
    return { ios: "battery.100", android: "battery_charging_full", web: "battery_charging_full" };
  }
  if (key.includes("FEATURES")) {
    return { ios: "sparkles", android: "auto_awesome", web: "auto_awesome" };
  }

  return { ios: "list.bullet.rectangle", android: "info", web: "info" };
}

function parseGsmArenaSections(raw: string): SpecCategoryGroup[] {
  const lines = raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  const sections: SpecCategoryGroup[] = [];
  let currentSection: SpecCategoryGroup | null = null;

  for (const line of lines) {
    const sectionMatch = line.match(/^\[(.+)\]$/);
    if (sectionMatch) {
      const title = sectionMatch[1].trim().toUpperCase();
      currentSection = {
        title,
        icon: getSectionIcon(title),
        rows: [],
      };
      sections.push(currentSection);
      continue;
    }

    const colonIdx = line.indexOf(":");
    const row: SpecRowItem =
      colonIdx > 0 && colonIdx < 28
        ? {
            label: line.slice(0, colonIdx).trim(),
            value: line.slice(colonIdx + 1).trim(),
          }
        : {
            label: null,
            value: line,
          };

    if (!currentSection) {
      currentSection = {
        title: "SPECIFICATIONS",
        icon: getSectionIcon("SPECIFICATIONS"),
        rows: [],
      };
      sections.push(currentSection);
    }

    currentSection.rows.push(row);
  }

  return sections.filter((section) => section.rows.length > 0);
}

/**
 * GSMArena-inspired hardware highlights grid and full categorized specification tables.
 */
export function PhoneSpecsSection({
  specs,
  detailedSpecification,
}: PhoneSpecsSectionProps) {
  const theme = useTheme();
  const scheme = useResolvedColorScheme();
  const isDark = scheme === "dark";

  const rawTiles: QuickHighlightTile[] = [
    {
      label: "Display",
      value: specs.display ?? "",
      icon: { ios: "iphone", android: "smartphone", web: "smartphone" },
    },
    {
      label: "Chipset",
      value: specs.processor ?? "",
      icon: { ios: "cpu", android: "developer_board", web: "developer_board" },
    },
    {
      label: "RAM",
      value: specs.ram ?? "",
      icon: { ios: "memorychip", android: "memory", web: "memory" },
    },
    {
      label: "Storage",
      value: specs.storage ?? "",
      icon: { ios: "internaldrive", android: "sd_storage", web: "sd_storage" },
    },
    {
      label: "Camera",
      value: specs.camera ?? "",
      icon: { ios: "camera", android: "photo_camera", web: "photo_camera" },
    },
    {
      label: "Battery",
      value: specs.battery ?? "",
      icon: { ios: "battery.100", android: "battery_charging_full", web: "battery_charging_full" },
    },
  ];
  const highlightTiles = rawTiles.filter((item) => item.value.trim().length > 0);

  const specCategories = parseGsmArenaSections(detailedSpecification);
  const zebraBg = isDark ? "rgba(255, 255, 255, 0.025)" : "rgba(15, 23, 42, 0.02)";

  return (
    <View style={styles.section}>
      {highlightTiles.length > 0 ? (
        <View style={styles.block}>
          <View style={styles.sectionHeadingRow}>
            <AppText variant="mid" style={styles.headingTitle}>
              Key Hardware Specs
            </AppText>
            <AppText variant="small" themeColor="textSecondary" style={styles.headingSub}>
              At a glance
            </AppText>
          </View>

          <View style={styles.grid}>
            {highlightTiles.map((tile) => (
              <AppCard key={tile.label} variant="outlined" padding="sm" style={styles.specCard}>
                <View style={styles.tileHeader}>
                  <AppIcon name={tile.icon} size={13} color={theme.primary} />
                  <AppText variant="small" themeColor="textSecondary" style={styles.tileLabel}>
                    {tile.label.toUpperCase()}
                  </AppText>
                </View>
                <AppText variant="normal" numberOfLines={2} style={styles.tileValue}>
                  {tile.value}
                </AppText>
              </AppCard>
            ))}
          </View>
        </View>
      ) : null}

      {specCategories.length > 0 ? (
        <View style={styles.block}>
          <View style={styles.sectionHeadingRow}>
            <AppText variant="mid" style={styles.headingTitle}>
              Full Specifications
            </AppText>
            <AppText variant="small" color={theme.primary} style={styles.headingSub}>
              {specCategories.length} categories
            </AppText>
          </View>

          <View style={styles.categoriesList}>
            {specCategories.map((category) => (
              <AppCard
                key={category.title}
                variant="outlined"
                padding="none"
                style={styles.categoryCard}
              >
                <View
                  style={[
                    styles.categoryHeader,
                    {
                      backgroundColor: theme.backgroundElement,
                      borderBottomColor: theme.border,
                    },
                  ]}
                >
                  <AppIcon name={category.icon} size={14} color={theme.primary} />
                  <AppText variant="small" color={theme.primary} style={styles.categoryTitle}>
                    {category.title}
                  </AppText>
                </View>

                {category.rows.map((row, idx) => (
                  <View
                    key={`${category.title}-${row.label ?? idx}-${idx}`}
                    style={[
                      styles.specRow,
                      idx % 2 === 1 && { backgroundColor: zebraBg },
                      idx > 0 && {
                        borderTopWidth: StyleSheet.hairlineWidth,
                        borderTopColor: theme.border,
                      },
                    ]}
                  >
                    {row.label ? (
                      <>
                        <View
                          style={[
                            styles.labelCol,
                            { borderRightColor: theme.border },
                          ]}
                        >
                          <AppText
                            variant="small"
                            themeColor="textSecondary"
                            style={styles.rowLabel}
                          >
                            {row.label}
                          </AppText>
                        </View>
                        <View style={styles.valueCol}>
                          <AppText variant="small" style={styles.rowValue}>
                            {row.value}
                          </AppText>
                        </View>
                      </>
                    ) : (
                      <View style={styles.fullValueCol}>
                        <AppText variant="small" style={styles.rowValue}>
                          {row.value}
                        </AppText>
                      </View>
                    )}
                  </View>
                ))}
              </AppCard>
            ))}
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: 10,
  },
  block: {
    gap: 6,
  },
  sectionHeadingRow: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "space-between",
  },
  headingTitle: {
    fontFamily: PoppinsFonts.semiBold,
    fontWeight: "normal",
    fontSize: 14.5,
    lineHeight: 19,
  },
  headingSub: {
    fontFamily: PoppinsFonts.medium,
    fontWeight: "normal",
    fontSize: 10.5,
    lineHeight: 14,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 5,
  },
  specCard: {
    width: "49%",
    gap: 2,
    padding: 7,
    borderRadius: 6,
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.035,
    shadowRadius: 2,
    elevation: 1,
  },
  tileHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  tileLabel: {
    fontFamily: PoppinsFonts.semiBold,
    fontWeight: "normal",
    fontSize: 9.5,
    lineHeight: 12,
    letterSpacing: 0.3,
  },
  tileValue: {
    fontFamily: PoppinsFonts.medium,
    fontWeight: "normal",
    fontSize: 12,
    lineHeight: 15.5,
  },
  categoriesList: {
    gap: 6,
  },
  categoryCard: {
    borderRadius: 7,
    overflow: "hidden",
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.035,
    shadowRadius: 2,
    elevation: 1,
  },
  categoryHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: Spacing.two + 2,
    paddingVertical: 5.5,
    borderBottomWidth: 1,
  },
  categoryTitle: {
    fontFamily: PoppinsFonts.bold,
    fontWeight: "normal",
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 0.5,
  },
  specRow: {
    flexDirection: "row",
    alignItems: "stretch",
  },
  labelCol: {
    width: "32%",
    paddingHorizontal: Spacing.two + 1,
    paddingVertical: 5.5,
    borderRightWidth: StyleSheet.hairlineWidth,
    justifyContent: "center",
  },
  valueCol: {
    flex: 1,
    paddingHorizontal: Spacing.two + 2,
    paddingVertical: 5.5,
    justifyContent: "center",
  },
  fullValueCol: {
    flex: 1,
    paddingHorizontal: Spacing.two + 2,
    paddingVertical: 5.5,
  },
  rowLabel: {
    fontFamily: PoppinsFonts.semiBold,
    fontWeight: "normal",
    fontSize: 10.5,
    lineHeight: 14,
  },
  rowValue: {
    fontSize: 11.5,
    lineHeight: 16,
  },
});
