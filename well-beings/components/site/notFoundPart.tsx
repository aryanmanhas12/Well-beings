"use client";

import dynamic from "next/dynamic";

/** The 404 page as a file of its own (see NotFoundPage.tsx for why). */
export const NotFoundPage = dynamic(() => import("./NotFoundPage").then((m) => m.NotFoundPage));
