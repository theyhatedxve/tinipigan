import { Text, View } from 'react-native';

import type { ThemeColors } from '../styles/theme';

export type MarkdownPreviewProps = {
  body: string;
  palette: ThemeColors;
  largeText: boolean;
  codeBg: string;
};

type InlineSegment = {
  text: string;
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  strike?: boolean;
  code?: boolean;
};

const INLINE_REGEX =
  /(\*\*[^*]+\*\*|__[^_]+__|~~[^~]+~~|\*[^*]+\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g;

function parseInline(text: string): InlineSegment[] {
  const parts = text.split(INLINE_REGEX);
  const result: InlineSegment[] = [];

  for (const part of parts) {
    if (!part) continue;
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      result.push({ text: part.slice(2, -2), bold: true });
    } else if (part.startsWith('__') && part.endsWith('__') && part.length > 4) {
      result.push({ text: part.slice(2, -2), underline: true });
    } else if (part.startsWith('~~') && part.endsWith('~~') && part.length > 4) {
      result.push({ text: part.slice(2, -2), strike: true });
    } else if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      result.push({ text: part.slice(1, -1), italic: true });
    } else if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      result.push({ text: part.slice(1, -1), code: true });
    } else if (part.startsWith('[') && part.includes('](') && part.endsWith(')')) {
      const labelEnd = part.indexOf('](');
      result.push({ text: part.slice(1, labelEnd), underline: true });
    } else {
      result.push({ text: part });
    }
  }

  return result;
}

function renderInlineSegments(
  text: string,
  palette: ThemeColors,
  codeBg: string,
  baseSize: number
) {
  const segments = parseInline(text);
  return segments.map((seg, idx) => (
    <Text
      key={idx}
      style={{
        fontWeight: seg.bold ? '700' : '400',
        fontStyle: seg.italic ? 'italic' : 'normal',
        textDecorationLine:
          seg.underline && seg.strike
            ? 'underline line-through'
            : seg.underline
              ? 'underline'
              : seg.strike
                ? 'line-through'
                : 'none',
        backgroundColor: seg.code ? codeBg : 'transparent',
        color: seg.code ? palette.primary : palette.text,
        fontFamily: seg.code ? 'monospace' : undefined,
        fontSize: seg.code ? baseSize - 1 : baseSize,
      }}
    >
      {seg.text}
    </Text>
  ));
}

export function MarkdownPreview({
  body,
  palette,
  largeText,
  codeBg,
}: MarkdownPreviewProps) {
  const baseSize = largeText ? 17 : 15;
  const lines = body.split('\n');

  if (!body.trim()) {
    return (
      <Text
        style={{
          color: palette.muted,
          fontSize: baseSize,
          fontStyle: 'italic',
        }}
      >
        Nothing written yet. Switch to Write mode to start editing.
      </Text>
    );
  }

  return (
    <View style={{ gap: 8 }}>
      {lines.map((rawLine, index) => {
        const line = rawLine.trimEnd();
        if (!line.trim()) {
          return <View key={index} style={{ height: 4 }} />;
        }

        if (line.startsWith('### ')) {
          return (
            <Text
              key={index}
              style={{
                fontSize: baseSize + 3,
                fontWeight: '700',
                color: palette.text,
                marginTop: 4,
              }}
            >
              {renderInlineSegments(line.slice(4), palette, codeBg, baseSize + 3)}
            </Text>
          );
        }

        if (line.startsWith('## ')) {
          return (
            <Text
              key={index}
              style={{
                fontSize: baseSize + 5,
                fontWeight: '800',
                color: palette.text,
                marginTop: 6,
              }}
            >
              {renderInlineSegments(line.slice(3), palette, codeBg, baseSize + 5)}
            </Text>
          );
        }

        if (line.startsWith('# ')) {
          return (
            <Text
              key={index}
              style={{
                fontSize: baseSize + 8,
                fontWeight: '800',
                color: palette.text,
                letterSpacing: -0.3,
                marginTop: 6,
              }}
            >
              {renderInlineSegments(line.slice(2), palette, codeBg, baseSize + 8)}
            </Text>
          );
        }

        if (line.startsWith('- ') || line.startsWith('* ')) {
          return (
            <View
              key={index}
              style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 8, paddingLeft: 4 }}
            >
              <Text
                style={{
                  color: palette.primary,
                  fontSize: baseSize,
                  fontWeight: '800',
                  lineHeight: baseSize + 8,
                }}
              >
                •
              </Text>
              <Text
                style={{
                  flex: 1,
                  color: palette.text,
                  fontSize: baseSize,
                  lineHeight: baseSize + 8,
                }}
              >
                {renderInlineSegments(line.slice(2), palette, codeBg, baseSize)}
              </Text>
            </View>
          );
        }

        const orderedMatch = line.match(/^(\d+\.)\s+(.*)$/);
        if (orderedMatch) {
          return (
            <View
              key={index}
              style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 8, paddingLeft: 4 }}
            >
              <Text
                style={{
                  color: palette.primary,
                  fontSize: baseSize,
                  fontWeight: '700',
                  lineHeight: baseSize + 8,
                }}
              >
                {orderedMatch[1]}
              </Text>
              <Text
                style={{
                  flex: 1,
                  color: palette.text,
                  fontSize: baseSize,
                  lineHeight: baseSize + 8,
                }}
              >
                {renderInlineSegments(orderedMatch[2], palette, codeBg, baseSize)}
              </Text>
            </View>
          );
        }

        return (
          <Text
            key={index}
            style={{
              color: palette.text,
              fontSize: baseSize,
              lineHeight: baseSize + 8,
            }}
          >
            {renderInlineSegments(line, palette, codeBg, baseSize)}
          </Text>
        );
      })}
    </View>
  );
}
