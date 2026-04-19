import * as React from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { Slot } from "@radix-ui/react-slot"
import { cn } from "@/lib/utils"
const SIDEBAR_WIDTH = { initial: "16rem", mobile: "16rem", desktop: "18rem" }
interface SidebarContextValue {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  isMobile: boolean
}
const SidebarContext = React.createContext<SidebarContextValue | null>(null)
function useSidebar() {
  const context = React.useContext(SidebarContext)
  if (context === null) {
    throw new Error("useSidebar must be used within a SidebarProvider")
  }
  return context
}
interface SidebarProviderProps extends React.PropsWithChildren {
  defaultOpen?: boolean
}
function SidebarProvider({
  children,
  defaultOpen = true,
}: SidebarProviderProps) {
  const [isOpen, setIsOpen] = React.useState(defaultOpen)
  const [isMobile, setIsMobile] = React.useState(() => {
    if (typeof window === "undefined") return false
    return window.matchMedia("(max-width: 768px)").matches
  })
  React.useEffect(() => {
    const mql = window.matchMedia("(max-width: 768px)")
    const handleChange = () => {
      setIsMobile(mql.matches)
    }
    mql.addEventListener("change", handleChange)
    return () => mql.removeEventListener("change", handleChange)
  }, [])

  React.useEffect(() => {
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === "Escape" && isOpen && isMobile) {
        setIsOpen(false)
      }
    }
    document.addEventListener("keydown", handleEsc)
    return () => document.removeEventListener("keydown", handleEsc)
  }, [isOpen, isMobile])
  return (
    <SidebarContext.Provider value={{ isOpen, onOpenChange: setIsOpen, isMobile }}>
      {children}
    </SidebarContext.Provider>
  )
}
const SidebarInset = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, children, ...props }, ref) => {
  const { isOpen, isMobile } = useSidebar()
  return (
    <div
      ref={ref}
      className={cn(
        "flex min-h-screen bg-background transition-all duration-300 ease-in-out",
        isOpen && !isMobile && "ml-[18rem]",
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
})
SidebarInset.displayName = "SidebarInset"
const SidebarTrigger = React.forwardRef<
  HTMLButtonElement,
  React.ButtonHTMLAttributes<HTMLButtonElement>
>(({ className, children, ...props }, ref) => {
  const { isOpen, onOpenChange } = useSidebar()
  return (
    <button
      ref={ref}
      onClick={() => onOpenChange(!isOpen)}
      className={cn(
        "inline-flex h-9 w-9 items-center justify-center rounded-lg transition-all hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring",
        className
      )}
      {...props}
    >
      {children ? (
        children
      ) : isOpen ? (
        <ChevronLeft className="h-4 w-4" />
      ) : (
        <ChevronRight className="h-4 w-4" />
      )}
    </button>
  )
})
SidebarTrigger.displayName = "SidebarTrigger"
const Sidebar = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => {
  const { isOpen, isMobile } = useSidebar()
  const widthClass = isMobile ? 'w-[16rem]' : isOpen ? 'w-[18rem]' : 'w-0 overflow-hidden'
  const mobileCloseClass = !isOpen && isMobile ? '-translate-x-full opacity-0 pointer-events-none' : ''
  return (
    <div
      ref={ref}
      className={cn(
        "fixed inset-y-0 left-0 z-50 flex h-full flex-col border-r border-primary/10 bg-sidebar transition-all duration-300 ease-in-out",
        widthClass,
        mobileCloseClass,
        className
      )}
      {...props}
    />
  )
})
Sidebar.displayName = "Sidebar"

const SidebarOverlay = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => {
  const { isOpen, isMobile, onOpenChange } = useSidebar()
  if (!isMobile || !isOpen) return null
  return (
    <div
      ref={ref}
      className={cn(
        "fixed inset-0 z-[45] bg-background/80 backdrop-blur-sm transition-opacity duration-300 ease-in-out opacity-100",
        className
      )}
      onClick={() => onOpenChange(false)}
      {...props}
    />
  )
})
SidebarOverlay.displayName = "SidebarOverlay"
const SidebarContent = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, children, ...props }, ref) => (
  <div ref={ref} className={cn("flex flex-1 flex-col overflow-auto", className)} {...props}>
    {children}
  </div>
))
SidebarContent.displayName = "SidebarContent"
const SidebarHeader = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn("p-5 shrink-0", className)} {...props} />
))
SidebarHeader.displayName = "SidebarHeader"
const SidebarFooter = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn("shrink-0 border-t border-primary/5 p-4", className)} {...props} />
))
SidebarFooter.displayName = "SidebarFooter"
const SidebarGroup = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn("px-3 py-2", className)} {...props} />
))
SidebarGroup.displayName = "SidebarGroup"
const SidebarGroupLabel = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => (
  <p
    ref={ref}
    className={cn(
      "px-3 py-4 text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]",
      className
    )}
    {...props}
  />
))
SidebarGroupLabel.displayName = "SidebarGroupLabel"
const SidebarSeparator = React.forwardRef<
  HTMLHRElement,
  React.HTMLAttributes<HTMLHRElement>
>(({ className, ...props }, ref) => (
  <hr ref={ref} className={cn("mx-6 my-4 border-muted/10 opacity-10", className)} {...props} />
))
SidebarSeparator.displayName = "SidebarSeparator"
const SidebarMenu = React.forwardRef<
  HTMLUListElement,
  React.HTMLAttributes<HTMLUListElement>
>(({ className, ...props }, ref) => (
  <ul ref={ref} className={cn("list-none m-0 p-0 flex-1 gap-1", className)} {...props} />
))
SidebarMenu.displayName = "SidebarMenu"
const SidebarMenuItem = React.forwardRef<
  HTMLLIElement,
  React.HTMLAttributes<HTMLLIElement>
>(({ className, ...props }, ref) => (
  <li ref={ref} className={cn("px-1", className)} {...props} />
))
SidebarMenuItem.displayName = "SidebarMenuItem"
const SidebarMenuButton = React.forwardRef<
  any,
  {
    asChild?: boolean
    isActive?: boolean
  } & React.ButtonHTMLAttributes<HTMLButtonElement>
>(({ className, isActive, asChild = false, ...props }, ref) => {
  const Comp = asChild ? Slot : "button"
  return (
    <Comp
      ref={ref}
      className={cn(
        "group flex w-full cursor-pointer items-center rounded-xl px-4 py-2 text-left transition-all duration-300 hover:bg-primary/5 hover:text-primary focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring",
        isActive
          ? "bg-primary/20 text-white font-black border-l-4 border-primary shadow-sm"
          : "text-muted-foreground hover:translate-x-1",
        className
      )}
      {...props}
    />
  )
})
SidebarMenuButton.displayName = "SidebarMenuButton"
export {
  SidebarProvider,
  SidebarInset,
  SidebarTrigger,
  Sidebar,
  SidebarOverlay,
  SidebarContent,
  SidebarHeader,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarSeparator,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
}