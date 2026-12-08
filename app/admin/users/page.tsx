import { UsersManager } from "@/components/admin/users-manager";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  const [users, groups] = await Promise.all([
    db.user.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        nationalCode: true,
        educationStage: true,
        fatherName: true,
        birthDateJalali: true,
        birthProvince: true,
        currentCircle: true,
        personnelPhotoUrl: true,
        idCardPhotoUrl: true,
        discoverSource: true,
        mobile: true,
        motherMobile: true,
        fatherMobile: true,
        homePhone: true,
        fatherJob: true,
        homeAddress: true,
        age: true,
        address: true,
        education: true,
        gender: true,
        email: true,
        role: true,
        group: true,
        groupId: true,
      },
    }),
    db.group.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      select: {
        id: true,
        name: true,
      },
    }),
  ]);

  return (
    <section className="space-y-4">
      <h2 className="text-lg font-bold md:text-2xl">مدیریت کاربران ثبت‌نام‌شده</h2>
      <UsersManager users={users} groups={groups} />
    </section>
  );
}
