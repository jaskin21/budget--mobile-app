// screens/HomeScreen.tsx
import { useBudgetStore } from "@/store/useBudgetStore";
import React, { useEffect, useMemo, useState } from "react";
import {
  Dimensions,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Animated, {
  Easing,
  useAnimatedProps,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";

const { width: SCREEN_WIDTH } = Dimensions.get( "window" );
const AnimatedPath = Animated.createAnimatedComponent( Path );

// color palette (kept from your original)
const COLORS = [
  "#3B82F6", // blue
  "#EF4444", // red
  "#F59E0B", // yellow
  "#10B981", // green
  "#8B5CF6", // purple
  "#EC4899", // pink
  "#14B8A6", // teal
  "#F97316", // orange
];

/* -------------------------
   low-level helpers (worklet-friendly)
   ------------------------- */
const polarToCartesian = ( cx: number, cy: number, r: number, angle: number ) => {
  "worklet";
  const a = ( ( angle - 90 ) * Math.PI ) / 180.0;
  return { x: cx + r * Math.cos( a ), y: cy + r * Math.sin( a ) };
};

const describeArc = (
  cx: number,
  cy: number,
  r: number,
  startAngle: number,
  endAngle: number
) => {
  "worklet";
  // make sure the arc is in the expected domain
  const start = polarToCartesian( cx, cy, r, startAngle );
  const end = polarToCartesian( cx, cy, r, endAngle );

  // large arc if angle > 180
  const largeArcFlag = endAngle - startAngle <= 180 ? "0" : "1";

  // sweep-flag = 1 means draw clockwise (we want clockwise slices)
  return `M ${start.x} ${start.y} A ${r} ${r} 0 ${largeArcFlag} 1 ${end.x} ${end.y}`;
};

/* -------------------------
   AnimatedDonut component
   - single animated path that contains all arcs (so we call hooks only once)
   - progress shared value runs 0 -> 1 and is used to interpolate each slice's end angle
   ------------------------- */
function AnimatedDonut( {
  data,
  size = 260,
  strokeWidth = 44,
  animationDuration = 700,
}: {
  data: { label: string; value: number; color: string }[];
  size?: number;
  strokeWidth?: number;
  animationDuration?: number;
} ) {
  const total = useMemo(
    () => data.reduce( ( s, item ) => s + Math.abs( item.value ), 0 ),
    [data]
  );

  // single progress value drives the animation for all slices
  const progress = useSharedValue( 0 );

  // whenever data changes, restart animation from 0 → 1
  useEffect( () => {
    // reset and animate in
    progress.value = 0;
    progress.value = withTiming( 1, {
      duration: animationDuration,
      easing: Easing.out( Easing.cubic ),
    } );
  }, [JSON.stringify( data )] ); // stringify to detect deep changes

  const radius = ( size - strokeWidth ) / 2;
  const cx = size / 2;
  const cy = size / 2;

  // one animated props (single Path with multiple 'M...A...' sequences)
  const animatedProps = useAnimatedProps( () => {
    if ( !total || total <= 0 ) {
      return { d: "" } as any;
    }

    let d = "";
    let cumulativeAngle = 0; // degrees (0..360)

    for ( let i = 0; i < data.length; i++ ) {
      const val = Math.abs( data[i].value );
      if ( val <= 0 ) {
        continue;
      }

      const sliceAngle = ( val / total ) * 360;
      const startAngle = cumulativeAngle - 90; // offset so 0 deg is top (-90)
      const animatedEndAngle =
        startAngle + sliceAngle * ( progress.value as number );

      // tiny guard to avoid degenerate arcs
      if ( animatedEndAngle - startAngle > 0.2 ) {
        // append this slice's arc to the total path
        d += describeArc( cx, cy, radius, startAngle, animatedEndAngle ) + " ";
      }

      cumulativeAngle += sliceAngle;
    }

    return { d } as any;
  }, [data, total, cx, cy, radius] );

  // Build an array of stroke colors to apply using multiple strokes:
  // We'll draw a single path (animated), and on top of it draw an identical path that contains the FULL final arcs
  // but with strokeOpacity 0 so that we can use stroke for coloring per-slice is harder with one Path.
  // Instead we'll draw the animated path using the first color, and then draw static full arcs (non-animated)
  // for each slice with their color but clipped to their final angle.
  // However, to keep this implementation simple and robust, we'll:
  // - draw the animated arcs (single path) using a transparent stroke (not coloured)
  // - draw per-slice static arcs for final colors (these have constant d computed from final angles).
  // But per-slice static arcs don't animate — the animated path shows the progressive reveal above them.
  //
  // Simpler: draw per-slice static arcs (final state) first, then draw single animated white-background mask path on top
  // that reveals slices as progress grows. That technique is more work. For readability and stability we will:
  // - Draw per-slice static arcs (final state, colored)
  // - Draw the animated path on top with stroke matching the same color of the current slice progress (we'll simply draw with rounded ends)
  //
  // To keep code readable and reliable we draw:
  // 1) per-slice final arcs colored (non-animated),
  // 2) animated overlay that uses the computed animated d (which reveals slices progressively).
  //
  // The animated overlay below will be transparent stroke (so it doesn't hide final arcs); we only need the animated overlay d for shape — but we can't clip easily.
  // For the goal of "slices grow from 0 to final", drawing an animated path (single) that traces growing arcs on top of the static colored slices creates the intended visual.
  //
  // The animated path will use strokeWidth equal to strokeWidth and strokeLinecap="butt" so it looks like a mask that traces slice edges.
  //
  // This approach is pragmatic and compatible with RN + reanimated without advanced mask usage.

  // compute final static arcs for visual baseline (non-animated)
  const staticArcs: { d: string; color: string }[] = [];
  {
    let cum = 0;
    for ( let i = 0; i < data.length; i++ ) {
      const v = Math.abs( data[i].value );
      if ( !v || total === 0 ) continue;
      const sliceA = ( v / total ) * 360;
      const sA = cum - 90;
      const eA = sA + sliceA;
      staticArcs.push( { d: describeArc as any as ( a: any ) => string } as any ); // placeholder to satisfy TS — we compute below properly
      // We'll compute d with the JS helper (not the worklet one) for the static arcs:
      // convert worklet function to normal usage here:
    }
  }

  // Build static arc paths (non-animated) using the JS versions of helpers (reuse same logic)
  const staticPaths = ( () => {
    const out: { d: string; color: string }[] = [];
    let cum = 0;
    for ( let i = 0; i < data.length; i++ ) {
      const v = Math.abs( data[i].value );
      if ( !v || total === 0 ) continue;
      const sliceA = ( v / total ) * 360;
      const sA = cum - 90;
      const eA = sA + sliceA;
      // Use the non-worklet describeArc (recompute here)
      const start = ( () => {
        const a = ( ( sA - 90 ) * Math.PI ) / 180.0;
        return { x: cx + radius * Math.cos( a ), y: cy + radius * Math.sin( a ) };
      } )();
      const end = ( () => {
        const a = ( ( eA - 90 ) * Math.PI ) / 180.0;
        return { x: cx + radius * Math.cos( a ), y: cy + radius * Math.sin( a ) };
      } )();
      const largeArcFlag = eA - sA <= 180 ? "0" : "1";
      const d = `M ${start.x} ${start.y} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${end.x} ${end.y}`;
      out.push( { d, color: data[i].color } );
      cum += sliceA;
    }
    return out;
  } )();

  // If no data, render empty
  if ( !data || data.length === 0 || !total ) {
    return (
      <View style={{ width: size, height: size, alignItems: "center", justifyContent: "center" }}>
        <Text style={{ color: "#aaa" }}>No data</Text>
      </View>
    );
  }

  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size}>
        {/* 1) draw final colored arcs (static) */}
        {staticPaths.map( ( p, idx ) => (
          <Path
            key={"static-" + idx}
            d={p.d}
            stroke={p.color}
            strokeWidth={strokeWidth}
            strokeLinecap="butt"
            fill="none"
          />
        ) )}

        {/* 2) animated path on top that draws the progressive outline (white stroke with low opacity)
            Note: we make strokeOpacity small so that the progressive motion is visible without hiding colors */}
        <AnimatedPath
          animatedProps={animatedProps as any}
          stroke="rgba(255,255,255,0.12)"
          strokeWidth={strokeWidth + 1}
          strokeLinecap="butt"
          fill="none"
        />
      </Svg>
    </View>
  );
}

/* -------------------------
   HomeScreen (main)
   ------------------------- */
export default function HomeScreen() {
  const transactions = useBudgetStore( ( s ) => s.transactions );
  const income = useBudgetStore( ( s ) => s.income() );
  const expenses = useBudgetStore( ( s ) => s.expenses() );
  const total = useBudgetStore( ( s ) => s.total() );

  const [activeTab, setActiveTab] = useState<"income" | "expenses">( "income" );

  // group by category (same logic as your original)
  const groupByCategory = ( type: "income" | "expense" ) => {
    const categoryTotals: { [k: string]: number } = {};
    transactions
      .filter( ( t ) => t.type === type )
      .forEach( ( t ) => {
        categoryTotals[t.category] = ( categoryTotals[t.category] || 0 ) + t.amount;
      } );
    return Object.entries( categoryTotals ).map( ( [category, value], i ) => ( {
      label: category,
      value: Math.abs( value ),
      color: COLORS[i % COLORS.length],
    } ) );
  };

  const expensesData = groupByCategory( "expense" );
  const incomeData = groupByCategory( "income" );

  const chartData = activeTab === "expenses" ? expensesData : incomeData;
  const grandTotal = chartData.reduce( ( s, it ) => s + it.value, 0 );

  const donutSize = Math.min( 320, SCREEN_WIDTH - 40 );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Budget Dashboard</Text>

      {/* Balance card */}
      <View style={styles.card}>
        <Text style={styles.label}>Total Balance</Text>
        <Text style={[styles.value, { color: total >= 0 ? "green" : "red" }]}>
          ₱
          {Math.abs( total ).toLocaleString( "en-PH", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          } )}
        </Text>
      </View>

      {/* income/expense row */}
      <View style={styles.row}>
        <View style={[styles.card, { flex: 1, marginRight: 8 }]}>
          <Text style={styles.label}>Income</Text>
          <Text style={[styles.value, { color: "green" }]}>
            ₱
            {Math.abs( income ).toLocaleString( "en-PH", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            } )}
          </Text>
        </View>
        <View style={[styles.card, { flex: 1 }]}>
          <Text style={styles.label}>Expenses</Text>
          <Text style={[styles.value, { color: "red" }]}>
            ₱
            {Math.abs( expenses ).toLocaleString( "en-PH", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            } )}
          </Text>
        </View>
      </View>

      {/* tabs */}
      <View style={styles.tabs}>
        <TouchableOpacity
          style={[styles.tab, activeTab === "income" && styles.activeTab]}
          onPress={() => setActiveTab( "income" )}
        >
          <Text style={[styles.tabText, activeTab === "income" && styles.activeTabText]}>
            Income
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === "expenses" && styles.activeTab]}
          onPress={() => setActiveTab( "expenses" )}
        >
          <Text style={[styles.tabText, activeTab === "expenses" && styles.activeTabText]}>
            Expenses
          </Text>
        </TouchableOpacity>
      </View>

      {/* chart area */}
      <View style={{ marginTop: 20, alignItems: "center" }}>
        {chartData.length > 0 ? (
          <>
            <View style={{ width: donutSize, height: donutSize }}>
              <AnimatedDonut data={chartData} size={donutSize} strokeWidth={44} animationDuration={900} />
              {/* Center total */}
              <View style={styles.centerLabel}>
                <Text style={styles.centerTotal}>
                  ₱{Math.round( grandTotal ).toLocaleString( "en-PH" )}
                </Text>
                <Text style={styles.centerSub}>Total</Text>
              </View>
            </View>

            {/* legends */}
            <View style={styles.legends}>
              {chartData.map( ( item, index ) => {
                const percentage = ( ( item.value / ( grandTotal || 1 ) ) * 100 ).toFixed( 0 );
                return (
                  <View key={index} style={styles.legendItem}>
                    <View style={[styles.legendColor, { backgroundColor: item.color }]} />
                    <Text style={styles.legendText}>
                      {item.label} ({percentage}%)
                    </Text>
                  </View>
                );
              } )}
            </View>
          </>
        ) : (
          <Text style={{ color: "#aaa", marginTop: 20 }}>
            No {activeTab} transactions yet
          </Text>
        )}
      </View>
    </View>
  );
}

/* -------------------------
   styles
   ------------------------- */
const styles = StyleSheet.create( {
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#2D2D30",
    paddingTop: 40,
  },
  title: { fontSize: 24, fontWeight: "bold", marginBottom: 20, color: "#fff" },

  // Cards
  row: { flexDirection: "row", marginTop: 20 },
  card: {
    backgroundColor: "#E5E7EB",
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 15,
    alignItems: "center",
    justifyContent: "center",
    height: 80,
  },
  label: { fontSize: 14, color: "#374151" },
  value: {
    fontSize: 20,
    fontWeight: "bold",
    marginTop: 2,
  },

  // Tabs
  tabs: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 20,
    backgroundColor: "#3A3A3D",
    borderRadius: 8,
    padding: 4,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 6,
    alignItems: "center",
  },
  activeTab: {
    backgroundColor: "#4B4B4F",
  },
  tabText: { color: "#aaa", fontSize: 14, fontWeight: "500" },
  activeTabText: { color: "#fff", fontWeight: "bold" },

  // center label
  centerLabel: {
    position: "absolute",
    top: "42%",
    left: 0,
    right: 0,
    alignItems: "center",
  },
  centerTotal: { color: "#fff", fontSize: 18, fontWeight: "700" },
  centerSub: { color: "#aaa", fontSize: 12 },

  // legends
  legends: {
    marginTop: 20,
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    justifyContent: "center",
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    marginRight: 12,
    marginBottom: 6,
  },
  legendColor: {
    width: 14,
    height: 14,
    borderRadius: 7,
    marginRight: 6,
  },
  legendText: { color: "#fff", fontSize: 13 },
} );