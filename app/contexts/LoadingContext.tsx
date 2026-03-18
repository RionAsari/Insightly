"use client";

import React, { createContext, useContext, useState, ReactNode } from 'react';

interface LoadingContextProps {
    isGlobalLoading: boolean;
    setGlobalLoading: (loading: boolean) => void;
}

const LoadingContext = createContext<LoadingContextProps | undefined>(undefined);

export function LoadingProvider({ children }: { children: ReactNode }) {
    // Start with loading true on initial mount
    const [isGlobalLoading, setGlobalLoading] = useState(true);

    return (
        <LoadingContext.Provider value={{ isGlobalLoading, setGlobalLoading }}>
            {children}
        </LoadingContext.Provider>
    );
}

export function useLoading() {
    const context = useContext(LoadingContext);
    if (context === undefined) {
        throw new Error('useLoading must be used within a LoadingProvider');
    }
    return context;
}
