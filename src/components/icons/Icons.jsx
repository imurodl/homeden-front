/**
 * Icons.jsx
 * 모든 SVG 아이콘을 중앙에서 관리하는 컴포넌트
 * 이모지 대신 일관된 아이콘을 제공하여 모든 환경에서 동일한 UI 보장
 */

import React from 'react';
import {
  FaUser,
  FaUsers,
  FaUserMd,
  FaUserTie,
  FaCalendarAlt,
  FaCheckCircle,
  FaComments,
  FaHourglassHalf,
  FaSearch,
  FaEdit,
  FaClipboardList,
  FaTooth,
  FaFileAlt,
  FaPills,
  FaHospital,
  FaExclamationTriangle,
  FaInfoCircle,
  FaMoneyBillWave,
  FaFileSignature,
  FaPhone,
  FaSave,
  FaCamera,
  FaEye,
  FaTrash,
  FaSyncAlt,
  FaStar,
  FaClock,
  FaBaby,
  FaSmoking,
  FaSyringe,
  FaBullseye,
  FaShieldAlt,
  FaHeart,
  FaWalking,
  FaCameraRetro,
  FaHourglass,
  FaClipboard,
  FaUserCircle,
  FaFemale
} from 'react-icons/fa';
import { FaChartLine, FaMobileAlt } from 'react-icons/fa';
import { CgGirl } from 'react-icons/cg';
import { RiWomenFill, RiWomenLine } from 'react-icons/ri';
import { FemaleConsultantIcon, FemaleConsultantSimpleIcon } from './FemaleConsultantIcon';

// 아이콘 컴포넌트 매핑
export const Icons = {
  // 사용자 관련
  User: FaUser,              // 👤
  Users: FaUsers,            // 👥
  UserMd: FaUserMd,          // 🧑‍⚕️ (의사)
  UserTie: FaUserTie,        // 👩‍💼 (상담사)
  UserCircle: FaUserCircle,  // 👤 (원형 사용자)
  Female: FaFemale,          // ♀️ (여성)
  Girl: CgGirl,              // 👧 (여성 포트레이트)
  WomenFill: RiWomenFill,    // 👩 (여성 실루엣)
  WomenLine: RiWomenLine,    // 👩 (여성 실루엣 아웃라인)
  FemaleConsultant: FemaleConsultantIcon,      // 👩‍💼 (여성 상담사 커스텀)
  FemaleConsultantSimple: FemaleConsultantSimpleIcon, // 👩‍💼 (여성 상담사 심플)
  
  // 일정 및 시간
  Calendar: FaCalendarAlt,   // 📅
  Clock: FaClock,            // 🕰️
  
  // 상태 표시
  CheckCircle: FaCheckCircle,   // ✅
  HourglassHalf: FaHourglassHalf, // ⌛
  Hourglass: FaHourglass,    // ⏳
  
  // 액션
  Search: FaSearch,          // 🔍
  Edit: FaEdit,              // ✏️
  Save: FaSave,              // 💾
  Eye: FaEye,                // 👁️
  Trash: FaTrash,            // 🗑️
  Sync: FaSyncAlt,           // 🔄
  
  // 의료 관련
  Tooth: FaTooth,            // 🦷
  Pills: FaPills,            // 💊
  Hospital: FaHospital,      // 🏥
  Syringe: FaSyringe,        // 💉
  Heart: FaHeart,            // ❤️
  Baby: FaBaby,              // 🤰
  Smoking: FaSmoking,        // 🚬
  
  // 정보 및 문서
  Info: FaInfoCircle,        // ℹ️
  Warning: FaExclamationTriangle, // ⚠️
  FileAlt: FaFileAlt,        // 📄
  FileSignature: FaFileSignature, // 📝
  ClipboardList: FaClipboardList, // 📋
  Clipboard: FaClipboard,    // 📋 (대체)
  
  // 커뮤니케이션
  Comments: FaComments,      // 💬
  Phone: FaPhone,            // 📞
  MobilePhone: FaMobileAlt,  // 📱
  
  // 기타
  Money: FaMoneyBillWave,    // 💰
  Camera: FaCamera,          // 📷
  CameraRetro: FaCameraRetro, // 📸
  Star: FaStar,              // ⭐
  Walking: FaWalking,        // 🚶
  Bullseye: FaBullseye,      // 🎯
  Shield: FaShieldAlt,       // 🛡️
  ChartLine: FaChartLine,    // 📊
};

// 기본 아이콘 래퍼 컴포넌트 (선택적 사용)
export const Icon = ({ name, size = 16, color, style, ...props }) => {
  const IconComponent = Icons[name];
  
  if (!IconComponent) {
    console.warn(`Icon "${name}" not found in Icons mapping`);
    return null;
  }
  
  return (
    <IconComponent 
      size={size} 
      color={color}
      style={{
        verticalAlign: 'middle',
        ...style
      }}
      {...props}
    />
  );
};

// 개별 아이콘 export (직접 사용하기 편하도록)
export const UserIcon = Icons.User;
export const UsersIcon = Icons.Users;
export const UserMdIcon = Icons.UserMd;
export const UserTieIcon = Icons.UserTie;
export const UserCircleIcon = Icons.UserCircle;
export const FemaleIcon = Icons.Female;
export const GirlIcon = Icons.Girl;
export const WomenFillIcon = Icons.WomenFill;
export const WomenLineIcon = Icons.WomenLine;
export { FemaleConsultantIcon, FemaleConsultantSimpleIcon };
export const CalendarIcon = Icons.Calendar;
export const ClockIcon = Icons.Clock;
export const CheckCircleIcon = Icons.CheckCircle;
export const HourglassHalfIcon = Icons.HourglassHalf;
export const HourglassIcon = Icons.Hourglass;
export const SearchIcon = Icons.Search;
export const EditIcon = Icons.Edit;
export const SaveIcon = Icons.Save;
export const EyeIcon = Icons.Eye;
export const TrashIcon = Icons.Trash;
export const SyncIcon = Icons.Sync;
export const ToothIcon = Icons.Tooth;
export const PillsIcon = Icons.Pills;
export const HospitalIcon = Icons.Hospital;
export const SyringeIcon = Icons.Syringe;
export const HeartIcon = Icons.Heart;
export const BabyIcon = Icons.Baby;
export const SmokingIcon = Icons.Smoking;
export const InfoIcon = Icons.Info;
export const WarningIcon = Icons.Warning;
export const FileAltIcon = Icons.FileAlt;
export const FileSignatureIcon = Icons.FileSignature;
export const ClipboardListIcon = Icons.ClipboardList;
export const ClipboardIcon = Icons.Clipboard;
export const CommentsIcon = Icons.Comments;
export const PhoneIcon = Icons.Phone;
export const MobilePhoneIcon = Icons.MobilePhone;
export const MoneyIcon = Icons.Money;
export const CameraIcon = Icons.Camera;
export const CameraRetroIcon = Icons.CameraRetro;
export const StarIcon = Icons.Star;
export const WalkingIcon = Icons.Walking;
export const BullseyeIcon = Icons.Bullseye;
export const ShieldIcon = Icons.Shield;
export const ChartLineIcon = Icons.ChartLine;

export default Icons;