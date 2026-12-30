"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { useUIThemeStore, renderSidebarIcon } from "@/store/ui-theme.store";

import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubItem,
  useSidebar,
} from "@/components/ui/sidebar";

function NavSubItem({
  subItem,
  pathname,
  isDarkMenu,
  onNavigate,
}: {
  subItem: any;
  pathname: string;
  isDarkMenu?: boolean;
  onNavigate: () => void;
}) {
  const isActive = (url: string) =>
    Boolean(url && url !== "#" && (pathname === url || pathname.startsWith(url + "/")));

  const subActive = isActive(subItem.url);
  const [subOpen, setSubOpen] = useState(false);

  const subLinkClass = (active: boolean) =>
    cn(
      "h-9 min-h-9 px-3 rounded-xl text-[13.5px] transition-all duration-150",
      isDarkMenu
        ? active
          ? "!bg-[#1c2433] !text-white font-semibold border border-primary/45 shadow-xs"
          : "text-slate-300/90 hover:!text-white hover:!bg-white/[0.06] font-normal"
        : active
        ? "!bg-primary/10 !text-primary font-semibold border border-primary/25 shadow-2xs"
        : "text-slate-600 hover:!text-slate-900 hover:!bg-slate-100/80 font-normal"
    );

  if (subItem.items) {
    return (
      <div className="group">
        <SidebarMenuButton
          type="button"
          onClick={() => setSubOpen((prev) => !prev)}
          className={cn(
            "group h-9 min-h-9 px-3 rounded-xl cursor-pointer",
            isDarkMenu
              ? "text-slate-300 hover:!text-white hover:!bg-white/[0.06]"
              : "text-slate-600 hover:!text-slate-900 hover:!bg-slate-100/80"
          )}
        >
          <span>{subItem.title}</span>
          <ChevronDown
            className={cn(
              "ml-auto h-4 w-4 transition-transform duration-200 opacity-70",
              subOpen && "rotate-180"
            )}
          />
        </SidebarMenuButton>
        {subOpen && (
          <SidebarMenuSub
            className={cn(
              "ml-3 pl-3 mt-1 space-y-1 border-l",
              isDarkMenu ? "border-white/[0.12]" : "border-slate-200"
            )}
          >
            {subItem.items.map((child: any) => (
              <SidebarMenuSubItem key={child.title}>
                <SidebarMenuButton
                  asChild
                  isActive={isActive(child.url)}
                  className={subLinkClass(isActive(child.url))}
                >
                  <Link href={child.url} onClick={onNavigate}>
                    {child.title}
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuSubItem>
            ))}
          </SidebarMenuSub>
        )}
      </div>
    );
  }

  return (
    <SidebarMenuSubItem key={subItem.title}>
      <SidebarMenuButton
        asChild
        isActive={subActive}
        className={subLinkClass(subActive)}
      >
        <Link href={subItem.url} onClick={onNavigate}>
          {subItem.title}
        </Link>
      </SidebarMenuButton>
    </SidebarMenuSubItem>
  );
}

// Helper component that encapsulates per-item state and effects without Radix ID hydration mismatch
function NavItem({
  item,
  pathname,
  isDarkMenu,
}: {
  item: any;
  pathname: string;
  isDarkMenu?: boolean;
}) {
  const { isMobile, setOpenMobile } = useSidebar();
  const isActive = (url: string) =>
    Boolean(url && url !== "#" && (pathname === url || pathname.startsWith(url + "/")));

  const isParentActive = (itm: any): boolean => {
    if (!itm.items) return false;
    return itm.items.some((sub: any) => {
      if (sub.items) {
        return sub.items.some((child: any) => isActive(child.url));
      }
      return isActive(sub.url);
    });
  };

  const parentActive = isParentActive(item);
  const [open, setOpen] = useState(Boolean(item.defaultOpen || parentActive));
  const { sidebarIconColor } = useUIThemeStore();

  const handleNavigate = () => {
    if (isMobile) {
      setOpenMobile(false);
    }
  };

  // Sync open state when the active route changes
  useEffect(() => {
    setOpen(parentActive);
  }, [parentActive]);

  const iconColorEfectivo =
    sidebarIconColor && sidebarIconColor !== "default"
      ? sidebarIconColor
      : parentActive
      ? "primary"
      : isDarkMenu
      ? "#94a3b8"
      : "default";

  if (item.items) {
    return (
      <SidebarMenuItem className="group">
        <SidebarMenuButton
          type="button"
          className={cn(
            "group cursor-pointer rounded-xl transition-all duration-150",
            isMobile ? "h-11 px-3 gap-3 text-[14.5px]" : "h-10 px-3 gap-2.5 text-[13px]",
            isDarkMenu
              ? parentActive
                ? "!bg-transparent !text-white font-bold hover:!bg-white/[0.06]"
                : "text-slate-300 hover:!text-white hover:!bg-white/[0.06] font-medium"
              : parentActive
              ? "!bg-transparent !text-slate-900 font-bold hover:!bg-slate-100/80"
              : "text-slate-700 hover:!text-slate-900 hover:!bg-slate-100/80 font-medium"
          )}
          isActive={parentActive}
          onClick={() => setOpen((prev) => !prev)}
        >
          {renderSidebarIcon(item.icon, iconColorEfectivo)}
          <span className="tracking-tight truncate">{item.title}</span>
          <ChevronDown
            className={cn(
              "ml-auto h-4 w-4 shrink-0 transition-transform duration-200",
              isDarkMenu ? "text-slate-400" : "text-slate-400",
              open && "rotate-180"
            )}
          />
        </SidebarMenuButton>

        {open && (
          <SidebarMenuSub
            className={cn(
              "ml-[22px] mr-0 pl-3.5 pr-0 py-1 mt-0.5 mb-1.5 space-y-1 border-l",
              isDarkMenu ? "border-white/[0.12]" : "border-slate-200"
            )}
          >
            {item.items.map((subItem: any) => (
              <NavSubItem
                key={subItem.title}
                subItem={subItem}
                pathname={pathname}
                isDarkMenu={isDarkMenu}
                onNavigate={handleNavigate}
              />
            ))}
          </SidebarMenuSub>
        )}
      </SidebarMenuItem>
    );
  }

  const leafActive = isActive(item.url);
  const leafIconColor =
    sidebarIconColor && sidebarIconColor !== "default"
      ? sidebarIconColor
      : leafActive
      ? "primary"
      : isDarkMenu
      ? "#94a3b8"
      : "default";

  // Leaf navigation item (no children)
  return (
    <SidebarMenuItem key={item.title}>
      <SidebarMenuButton
        asChild
        isActive={leafActive}
        className={cn(
          "rounded-xl transition-all duration-150",
          isMobile ? "h-11 px-3 gap-3 text-[14.5px]" : "h-10 px-3 gap-2.5 text-[13px]",
          isDarkMenu
            ? leafActive
              ? "!bg-[#1c2433] !text-white font-semibold border border-primary/45 shadow-xs"
              : "text-slate-300 hover:!text-white hover:!bg-white/[0.06] font-medium"
            : leafActive
            ? "!bg-primary/10 !text-primary font-semibold border border-primary/25"
            : "text-slate-700 hover:!text-slate-900 hover:!bg-slate-100/80 font-medium"
        )}
      >
        <Link href={item.url} onClick={handleNavigate}>
          {renderSidebarIcon(item.icon, leafIconColor)}
          <span className="truncate">{item.title}</span>
        </Link>
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
}

export function NavMain({
  items,
  isDarkMenu = false,
}: {
  items: any[];
  isDarkMenu?: boolean;
}) {
  const pathname = usePathname();

  return (
    <SidebarMenu className="space-y-1">
      {items.map((item) => (
        <NavItem
          key={item.title}
          item={item}
          pathname={pathname}
          isDarkMenu={isDarkMenu}
        />
      ))}
    </SidebarMenu>
  );
}