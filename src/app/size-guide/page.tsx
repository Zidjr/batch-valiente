"use client";

import React, { useState } from "react";
import { SketchRulerIcon } from "@/components/SketchIcons";
import { useLocale } from "@/lib/i18n/LocaleContext";
import { COPY, pickText } from "@/lib/i18n/copy";

const ZIP_UP_ROWS = [
  { size: "S", length: 65, width: 73 },
  { size: "M", length: 67, width: 75 },
  { size: "L", length: 69, width: 76 },
] as const;

const RINGER_TEE_ROWS = [
  { size: "S", chest: 52, length: 67, sleeve: 20.5, backWidth: 48, armWidth: 19.5 },
  { size: "M", chest: 54, length: 68.5, sleeve: 21.5, backWidth: 50, armWidth: 20.5 },
  { size: "L", chest: 56, length: 70, sleeve: 22.5, backWidth: 52, armWidth: 21.5 },
] as const;

const BABY_TEE_ROWS = [
  { size: "S", bust: "37-42", waist: "28-33", length: 51 },
  { size: "M", bust: "38-43", waist: "29-34", length: 52 },
  { size: "L", bust: "39-44", waist: "30-35", length: 53 },
] as const;

const SWEATPANTS_ROWS = [
  { size: "S", inseam: 72.5, rise: 31.5, length: 104, waist: 38 },
  { size: "M", inseam: 73.5, rise: 33, length: 106.5, waist: 40 },
  { size: "L", inseam: 75, rise: 34, length: 109, waist: 42 },
] as const;

const CREWNECK_ROWS = [
  { size: "S", back: 66.5, chest: 66, shoulder: 66, sleeve: 56.5 },
  { size: "M", back: 68.5, chest: 68.5, shoulder: 68, sleeve: 57.5 },
  { size: "L", back: 70.5, chest: 71, shoulder: 70, sleeve: 58.5 },
] as const;

const GENERAL_TEE_ROWS = [
  { size: "XS–S", width: 60, length: 68 },
  { size: "M–L", width: 64, length: 70 },
  { size: "XL", width: 68, length: 72 },
] as const;

const SIZES = ["S", "M", "L"] as const;

type ChartId =
  | "zip-ups"
  | "ringer-tee"
  | "baby-tee"
  | "sweatpants"
  | "fw25-hoodie-set"
  | "crewnecks"
  | "general-tee";

export default function SizeGuidePage() {
  const { locale } = useLocale();
  const tbd = pickText(COPY.sizeGuide.tbd, locale);
  const [openChart, setOpenChart] = useState<ChartId>("zip-ups");

  const charts: Array<{
    id: ChartId;
    title: string;
    table: React.ReactNode;
  }> = [
    {
      id: "zip-ups",
      title: pickText(COPY.sizeGuide.zipUps.title, locale),
      table: (
        <table className="w-full text-xs sm:text-sm border-collapse bg-valiente-canvas border border-valiente-signal">
          <thead>
            <tr className="border-b border-valiente-signal text-valiente-signal uppercase text-xs">
              <th className="p-2.5 sm:p-3 text-start">
                {pickText(COPY.sizeGuide.sizeCol, locale)}
              </th>
              <th className="p-2.5 sm:p-3 text-start">
                {pickText(COPY.sizeGuide.zipUps.length, locale)}
              </th>
              <th className="p-2.5 sm:p-3 text-start">
                {pickText(COPY.sizeGuide.zipUps.width, locale)}
              </th>
            </tr>
          </thead>
          <tbody>
            {ZIP_UP_ROWS.map((row) => (
              <tr
                key={row.size}
                className="border-b border-valiente-signal/40 last:border-b-0"
              >
                <td className="p-2.5 sm:p-3 text-valiente-signal">{row.size}</td>
                <td className="p-2.5 sm:p-3 text-valiente-signal">{row.length}</td>
                <td className="p-2.5 sm:p-3 text-valiente-signal">{row.width}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ),
    },
    {
      id: "ringer-tee",
      title: pickText(COPY.sizeGuide.ringerTee.title, locale),
      table: (
        <table className="w-full text-xs sm:text-sm border-collapse bg-valiente-canvas border border-valiente-signal">
          <thead>
            <tr className="border-b border-valiente-signal text-valiente-signal uppercase text-xs">
              <th className="p-2.5 sm:p-3 text-start">
                {pickText(COPY.sizeGuide.sizeCol, locale)}
              </th>
              <th className="p-2.5 sm:p-3 text-start">
                {pickText(COPY.sizeGuide.ringerTee.chest, locale)}
              </th>
              <th className="p-2.5 sm:p-3 text-start">
                {pickText(COPY.sizeGuide.ringerTee.frontLength, locale)}
              </th>
              <th className="p-2.5 sm:p-3 text-start">
                {pickText(COPY.sizeGuide.ringerTee.sleeveLength, locale)}
              </th>
              <th className="p-2.5 sm:p-3 text-start">
                {pickText(COPY.sizeGuide.ringerTee.backWidth, locale)}
              </th>
              <th className="p-2.5 sm:p-3 text-start">
                {pickText(COPY.sizeGuide.ringerTee.armWidth, locale)}
              </th>
            </tr>
          </thead>
          <tbody>
            {RINGER_TEE_ROWS.map((row) => (
              <tr
                key={row.size}
                className="border-b border-valiente-signal/40 last:border-b-0"
              >
                <td className="p-2.5 sm:p-3 text-valiente-signal">{row.size}</td>
                <td className="p-2.5 sm:p-3 text-valiente-signal">{row.chest}</td>
                <td className="p-2.5 sm:p-3 text-valiente-signal">{row.length}</td>
                <td className="p-2.5 sm:p-3 text-valiente-signal">{row.sleeve}</td>
                <td className="p-2.5 sm:p-3 text-valiente-signal">{row.backWidth}</td>
                <td className="p-2.5 sm:p-3 text-valiente-signal">{row.armWidth}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ),
    },
    {
      id: "baby-tee",
      title: pickText(COPY.sizeGuide.babyTee.title, locale),
      table: (
        <table className="w-full text-xs sm:text-sm border-collapse bg-valiente-canvas border border-valiente-signal">
          <thead>
            <tr className="border-b border-valiente-signal text-valiente-signal uppercase text-xs">
              <th className="p-2.5 sm:p-3 text-start">
                {pickText(COPY.sizeGuide.sizeCol, locale)}
              </th>
              <th className="p-2.5 sm:p-3 text-start">
                {pickText(COPY.sizeGuide.babyTee.bust, locale)}
              </th>
              <th className="p-2.5 sm:p-3 text-start">
                {pickText(COPY.sizeGuide.babyTee.waist, locale)}
              </th>
              <th className="p-2.5 sm:p-3 text-start">
                {pickText(COPY.sizeGuide.babyTee.length, locale)}
              </th>
            </tr>
          </thead>
          <tbody>
            {BABY_TEE_ROWS.map((row) => (
              <tr
                key={row.size}
                className="border-b border-valiente-signal/40 last:border-b-0"
              >
                <td className="p-2.5 sm:p-3 text-valiente-signal">{row.size}</td>
                <td className="p-2.5 sm:p-3 text-valiente-signal">{row.bust}</td>
                <td className="p-2.5 sm:p-3 text-valiente-signal">{row.waist}</td>
                <td className="p-2.5 sm:p-3 text-valiente-signal">{row.length}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ),
    },
    {
      id: "sweatpants",
      title: pickText(COPY.sizeGuide.sweatpants.title, locale),
      table: (
        <table className="w-full text-xs sm:text-sm border-collapse bg-valiente-canvas border border-valiente-signal">
          <thead>
            <tr className="border-b border-valiente-signal text-valiente-signal uppercase text-xs">
              <th className="p-2.5 sm:p-3 text-start">
                {pickText(COPY.sizeGuide.sizeCol, locale)}
              </th>
              <th className="p-2.5 sm:p-3 text-start">
                {pickText(COPY.sizeGuide.sweatpants.inseam, locale)}
              </th>
              <th className="p-2.5 sm:p-3 text-start">
                {pickText(COPY.sizeGuide.sweatpants.rise, locale)}
              </th>
              <th className="p-2.5 sm:p-3 text-start">
                {pickText(COPY.sizeGuide.sweatpants.length, locale)}
              </th>
              <th className="p-2.5 sm:p-3 text-start">
                {pickText(COPY.sizeGuide.sweatpants.waist, locale)}
              </th>
            </tr>
          </thead>
          <tbody>
            {SWEATPANTS_ROWS.map((row) => (
              <tr
                key={row.size}
                className="border-b border-valiente-signal/40 last:border-b-0"
              >
                <td className="p-2.5 sm:p-3 text-valiente-signal">{row.size}</td>
                <td className="p-2.5 sm:p-3 text-valiente-signal">{row.inseam}</td>
                <td className="p-2.5 sm:p-3 text-valiente-signal">{row.rise}</td>
                <td className="p-2.5 sm:p-3 text-valiente-signal">{row.length}</td>
                <td className="p-2.5 sm:p-3 text-valiente-signal">{row.waist}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ),
    },
    {
      id: "fw25-hoodie-set",
      title: pickText(COPY.sizeGuide.fw25HoodieSet.title, locale),
      table: (
        <table className="w-full text-xs sm:text-sm border-collapse bg-valiente-canvas border border-valiente-signal">
          <thead>
            <tr className="border-b border-valiente-signal text-valiente-signal uppercase text-xs">
              <th className="p-2.5 sm:p-3 text-start">
                {pickText(COPY.sizeGuide.sizeCol, locale)}
              </th>
              <th className="p-2.5 sm:p-3 text-start">
                {pickText(COPY.sizeGuide.fw25HoodieSet.hoodieLength, locale)}
              </th>
              <th className="p-2.5 sm:p-3 text-start">
                {pickText(COPY.sizeGuide.fw25HoodieSet.hoodieWidth, locale)}
              </th>
              <th className="p-2.5 sm:p-3 text-start">
                {pickText(COPY.sizeGuide.fw25HoodieSet.pantsLength, locale)}
              </th>
              <th className="p-2.5 sm:p-3 text-start">
                {pickText(COPY.sizeGuide.fw25HoodieSet.pantsWaist, locale)}
              </th>
            </tr>
          </thead>
          <tbody>
            {SIZES.map((size) => (
              <tr
                key={size}
                className="border-b border-valiente-signal/40 last:border-b-0"
              >
                <td className="p-2.5 sm:p-3 text-valiente-signal">{size}</td>
                <td className="p-2.5 sm:p-3 text-valiente-signal/75 text-xs">{tbd}</td>
                <td className="p-2.5 sm:p-3 text-valiente-signal/75 text-xs">{tbd}</td>
                <td className="p-2.5 sm:p-3 text-valiente-signal/75 text-xs">{tbd}</td>
                <td className="p-2.5 sm:p-3 text-valiente-signal/75 text-xs">{tbd}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ),
    },
    {
      id: "crewnecks",
      title: pickText(COPY.sizeGuide.crewnecks.title, locale),
      table: (
        <table className="w-full text-xs sm:text-sm border-collapse bg-valiente-canvas border border-valiente-signal">
          <thead>
            <tr className="border-b border-valiente-signal text-valiente-signal uppercase text-xs">
              <th className="p-2.5 sm:p-3 text-start">
                {pickText(COPY.sizeGuide.sizeCol, locale)}
              </th>
              <th className="p-2.5 sm:p-3 text-start">
                {pickText(COPY.sizeGuide.crewnecks.back, locale)}
              </th>
              <th className="p-2.5 sm:p-3 text-start">
                {pickText(COPY.sizeGuide.crewnecks.chest, locale)}
              </th>
              <th className="p-2.5 sm:p-3 text-start">
                {pickText(COPY.sizeGuide.crewnecks.shoulder, locale)}
              </th>
              <th className="p-2.5 sm:p-3 text-start">
                {pickText(COPY.sizeGuide.crewnecks.sleeve, locale)}
              </th>
            </tr>
          </thead>
          <tbody>
            {CREWNECK_ROWS.map((row) => (
              <tr
                key={row.size}
                className="border-b border-valiente-signal/40 last:border-b-0"
              >
                <td className="p-2.5 sm:p-3 text-valiente-signal">{row.size}</td>
                <td className="p-2.5 sm:p-3 text-valiente-signal">{row.back}</td>
                <td className="p-2.5 sm:p-3 text-valiente-signal">{row.chest}</td>
                <td className="p-2.5 sm:p-3 text-valiente-signal">{row.shoulder}</td>
                <td className="p-2.5 sm:p-3 text-valiente-signal">{row.sleeve}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ),
    },
    {
      id: "general-tee",
      title: pickText(COPY.sizeGuide.generalTee.title, locale),
      table: (
        <table className="w-full text-xs sm:text-sm border-collapse bg-valiente-canvas border border-valiente-signal">
          <thead>
            <tr className="border-b border-valiente-signal text-valiente-signal uppercase text-xs">
              <th className="p-2.5 sm:p-3 text-start">
                {pickText(COPY.sizeGuide.sizeCol, locale)}
              </th>
              <th className="p-2.5 sm:p-3 text-start">
                {pickText(COPY.sizeGuide.generalTee.width, locale)}
              </th>
              <th className="p-2.5 sm:p-3 text-start">
                {pickText(COPY.sizeGuide.generalTee.length, locale)}
              </th>
            </tr>
          </thead>
          <tbody>
            {GENERAL_TEE_ROWS.map((row) => (
              <tr
                key={row.size}
                className="border-b border-valiente-signal/40 last:border-b-0"
              >
                <td className="p-2.5 sm:p-3 text-valiente-signal">{row.size}</td>
                <td className="p-2.5 sm:p-3 text-valiente-signal">{row.width}</td>
                <td className="p-2.5 sm:p-3 text-valiente-signal">{row.length}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ),
    },
  ];

  return (
    <main className="w-full flex-1 bg-valiente-canvas text-valiente-signal">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-8 sm:py-16 lg:py-[140px] space-y-6 md:space-y-[120px]">
        <div className="border-b border-valiente-signal pb-6 sm:pb-10 space-y-3 sm:space-y-4">
          <div className="flex items-center gap-3 sm:gap-4 text-valiente-signal">
            <SketchRulerIcon className="w-8 h-8 sm:w-9 sm:h-9 shrink-0" />
            <h1 className="font-display text-4xl sm:text-7xl lg:text-8xl leading-[0.86] tracking-[-0.045em] uppercase">
              {pickText(COPY.sizeGuide.heading, locale)}
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-valiente-signal max-w-2xl leading-relaxed">
            {pickText(COPY.sizeGuide.subtitle, locale)}
          </p>
        </div>

        {/* Horizontally scrollable quick-select garment tabs on mobile */}
        <div className="md:hidden flex flex-nowrap items-center gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {charts.map((chart) => {
            const active = openChart === chart.id;
            return (
              <button
                key={chart.id}
                type="button"
                onClick={() => setOpenChart(chart.id)}
                className={`min-h-[44px] px-3.5 py-2 border border-valiente-signal text-xs uppercase tracking-[0.04em] whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? "bg-valiente-signal text-valiente-canvas"
                    : "bg-valiente-canvas text-valiente-signal"
                }`}
              >
                {chart.title}
              </button>
            );
          })}
        </div>

        <div className="border-b border-valiente-signal md:border-b-0 space-y-0 md:space-y-[120px]">
          {charts.map((chart) => {
            const isOpen = openChart === chart.id;
            return (
              <section
                key={chart.id}
                className="border-t border-valiente-signal py-2 md:pt-10 md:pb-0 space-y-3 md:space-y-6"
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenChart(chart.id)}
                  className="md:hidden w-full min-h-[48px] py-2 flex items-center justify-between gap-3 text-start cursor-pointer"
                >
                  <span className="text-base tracking-[-0.02em] text-valiente-signal uppercase">
                    {chart.title}
                  </span>
                  <span aria-hidden="true" className="text-lg shrink-0">
                    {isOpen ? "−" : "+"}
                  </span>
                </button>

                <h2 className="hidden md:block text-2xl sm:text-4xl tracking-[-0.03em] text-valiente-signal uppercase">
                  {chart.title}
                </h2>

                <div
                  className={`overflow-x-auto pb-4 md:pb-0 ${
                    isOpen ? "block" : "hidden md:block"
                  }`}
                >
                  {chart.table}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </main>
  );
}
