import {createElement, Ship, TrainFront, BusFront, Bike, Circle, Plus, Minus, X, Aperture, ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Backpack, BadgeCheck, Banknote, BatteryMedium, Bell, BookOpen, CalendarDays, Camera, CarFront, Check, ChevronDown, ChevronLeft, ChevronRight, CircleDot, CircleGauge, CircleHelp, CirclePlay, CircleStop, Cloud, CloudRain, CloudSun, Compass, CornerDownLeft, CreditCard, Cross, Crosshair, DoorOpen, Eye, FastForward, Film, Flag, Flame, Focus, Footprints, Fuel, Fullscreen, Hand, HandCoins, HardDrive, Heart, HeartPulse, Home, Images, Info, LifeBuoy, LocateFixed, LogOut, Map, MapPin, Maximize2, Medal, Menu, MessageCircle, MessageSquare, Minimize2, Mouse, Music, Navigation, NotebookText, Pause, Play, Radio, RefreshCw, Repeat2, Scan, Send, Settings2, Shield, ShieldAlert, ShoppingBag, Signal, Siren, SlidersHorizontal, Smartphone, Sparkles, Star, Sun, Target, ThumbsUp, Timer, TriangleAlert, Undo2, UserRound, Users, Volume1, Volume2, VolumeX} from 'lucide'
const symbols = {tour:Ship,rail:TrainFront,circle:Circle,fuel:Fuel,in:Plus,out:Minus,
  'map-pin': MapPin, 'hard-drive': HardDrive, story:Play, compass:Compass, free:Compass,
  settings:Settings2,sound:Volume2,mute:VolumeX,expand:Maximize2,collapse:Minimize2, rotate:Smartphone,
  close:X,back:ChevronLeft,next:ChevronRight,enter:CornerDownLeft,
  phone:Smartphone,camera:Camera,map:Map,skip:FastForward,time:Timer,bike:Bike,bus:BusFront,car:CarFront,people:Users,fire:Crosshair,
  heart:Heart,feet:Footprints,sun:Sun,up:ArrowUp,down:ArrowDown,money:Banknote,bank:CreditCard,
  bell:Bell,sky:CloudSun,radio:Radio,signal:Signal,eye:Eye,battery:BatteryMedium,storylog:BookOpen,
  check:Check,hand:Hand,pause:Pause,aim:Focus,menu:Menu,dot:CircleDot,gps:LocateFixed,flag:Flag,
  refresh:RefreshCw,volume:Volume1,music:Music,film:Film,mouse:Mouse,info:Info,slider:SlidersHorizontal,
  gallery:Images,star:Star,shop:ShoppingBag,undo:Undo2,chat:MessageSquare,nav:Navigation,rain:CloudRain,
  medic:Cross,rob:HandCoins,message:MessageCircle,help:CircleHelp,more:ChevronDown,rescue:LifeBuoy,
  exit:LogOut,play:CirclePlay,warning:TriangleAlert,bag:Backpack,like:ThumbsUp,send:Send,siren:Siren,
  left:ArrowLeft,right:ArrowRight,home:Home,flame:Flame,full:Fullscreen,secret:Sparkles,scan:Scan,
  aperture:Aperture,health:HeartPulse,speed:CircleGauge,door:DoorOpen,day:CalendarDays,verified:BadgeCheck,
  win:Medal,user:UserRound,target:Target,stop:CircleStop,cloud:Cloud,shield:Shield,police:ShieldAlert,
  notes:NotebookText,repeat:Repeat2
}
export function icon(name,size=22) {
  return createElement(symbols[name]||CircleDot,{width:size,height:size,'stroke-width':2,'aria-hidden':'true'}).outerHTML
}
export const $=s=>document.querySelector(s)
export const escape=s=>String(s??'').replace(/[<>&"']/g,t=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[t]))
