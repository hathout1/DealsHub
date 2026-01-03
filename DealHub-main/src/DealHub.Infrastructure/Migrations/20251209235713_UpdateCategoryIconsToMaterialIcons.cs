using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace DealHub.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class UpdateCategoryIconsToMaterialIcons : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.UpdateData(
                table: "Categories",
                keyColumn: "Id",
                keyValue: 1,
                columns: new[] { "CreatedAt", "IconUrl" },
                values: new object[] { new DateTime(2025, 12, 9, 23, 57, 2, 56, DateTimeKind.Utc).AddTicks(2344), "restaurant" });

            migrationBuilder.UpdateData(
                table: "Categories",
                keyColumn: "Id",
                keyValue: 2,
                columns: new[] { "CreatedAt", "IconUrl" },
                values: new object[] { new DateTime(2025, 12, 9, 23, 57, 2, 56, DateTimeKind.Utc).AddTicks(2370), "checkroom" });

            migrationBuilder.UpdateData(
                table: "Categories",
                keyColumn: "Id",
                keyValue: 3,
                columns: new[] { "CreatedAt", "IconUrl" },
                values: new object[] { new DateTime(2025, 12, 9, 23, 57, 2, 56, DateTimeKind.Utc).AddTicks(2371), "devices" });

            migrationBuilder.UpdateData(
                table: "Categories",
                keyColumn: "Id",
                keyValue: 4,
                columns: new[] { "CreatedAt", "IconUrl" },
                values: new object[] { new DateTime(2025, 12, 9, 23, 57, 2, 56, DateTimeKind.Utc).AddTicks(2373), "flight" });

            migrationBuilder.UpdateData(
                table: "Categories",
                keyColumn: "Id",
                keyValue: 5,
                columns: new[] { "CreatedAt", "IconUrl" },
                values: new object[] { new DateTime(2025, 12, 9, 23, 57, 2, 56, DateTimeKind.Utc).AddTicks(2374), "spa" });

            migrationBuilder.UpdateData(
                table: "Categories",
                keyColumn: "Id",
                keyValue: 6,
                columns: new[] { "CreatedAt", "IconUrl" },
                values: new object[] { new DateTime(2025, 12, 9, 23, 57, 2, 56, DateTimeKind.Utc).AddTicks(2376), "fitness_center" });

            migrationBuilder.UpdateData(
                table: "Categories",
                keyColumn: "Id",
                keyValue: 7,
                columns: new[] { "CreatedAt", "IconUrl" },
                values: new object[] { new DateTime(2025, 12, 9, 23, 57, 2, 56, DateTimeKind.Utc).AddTicks(2377), "home" });

            migrationBuilder.UpdateData(
                table: "Categories",
                keyColumn: "Id",
                keyValue: 8,
                columns: new[] { "CreatedAt", "IconUrl" },
                values: new object[] { new DateTime(2025, 12, 9, 23, 57, 2, 56, DateTimeKind.Utc).AddTicks(2380), "build" });

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 1,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 9, 23, 57, 2, 56, DateTimeKind.Utc).AddTicks(2119));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 2,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 9, 23, 57, 2, 56, DateTimeKind.Utc).AddTicks(2123));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 3,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 9, 23, 57, 2, 56, DateTimeKind.Utc).AddTicks(2124));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 4,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 9, 23, 57, 2, 56, DateTimeKind.Utc).AddTicks(2140));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 5,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 9, 23, 57, 2, 56, DateTimeKind.Utc).AddTicks(2141));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 6,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 9, 23, 57, 2, 56, DateTimeKind.Utc).AddTicks(2142));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 7,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 9, 23, 57, 2, 56, DateTimeKind.Utc).AddTicks(2143));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 8,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 9, 23, 57, 2, 56, DateTimeKind.Utc).AddTicks(2144));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 9,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 9, 23, 57, 2, 56, DateTimeKind.Utc).AddTicks(2145));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 10,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 9, 23, 57, 2, 56, DateTimeKind.Utc).AddTicks(2146));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 11,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 9, 23, 57, 2, 56, DateTimeKind.Utc).AddTicks(2147));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 12,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 9, 23, 57, 2, 56, DateTimeKind.Utc).AddTicks(2148));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 13,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 9, 23, 57, 2, 56, DateTimeKind.Utc).AddTicks(2149));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 14,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 9, 23, 57, 2, 56, DateTimeKind.Utc).AddTicks(2150));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 15,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 9, 23, 57, 2, 56, DateTimeKind.Utc).AddTicks(2151));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 16,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 9, 23, 57, 2, 56, DateTimeKind.Utc).AddTicks(2152));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 17,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 9, 23, 57, 2, 56, DateTimeKind.Utc).AddTicks(2153));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 18,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 9, 23, 57, 2, 56, DateTimeKind.Utc).AddTicks(2154));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 19,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 9, 23, 57, 2, 56, DateTimeKind.Utc).AddTicks(2155));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 20,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 9, 23, 57, 2, 56, DateTimeKind.Utc).AddTicks(2156));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 21,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 9, 23, 57, 2, 56, DateTimeKind.Utc).AddTicks(2157));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 22,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 9, 23, 57, 2, 56, DateTimeKind.Utc).AddTicks(2158));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 23,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 9, 23, 57, 2, 56, DateTimeKind.Utc).AddTicks(2161));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 24,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 9, 23, 57, 2, 56, DateTimeKind.Utc).AddTicks(2162));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 25,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 9, 23, 57, 2, 56, DateTimeKind.Utc).AddTicks(2163));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 26,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 9, 23, 57, 2, 56, DateTimeKind.Utc).AddTicks(2184));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 27,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 9, 23, 57, 2, 56, DateTimeKind.Utc).AddTicks(2185));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 28,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 9, 23, 57, 2, 56, DateTimeKind.Utc).AddTicks(2186));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 29,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 9, 23, 57, 2, 56, DateTimeKind.Utc).AddTicks(2187));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 30,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 9, 23, 57, 2, 56, DateTimeKind.Utc).AddTicks(2189));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 31,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 9, 23, 57, 2, 56, DateTimeKind.Utc).AddTicks(2190));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 32,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 9, 23, 57, 2, 56, DateTimeKind.Utc).AddTicks(2191));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 33,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 9, 23, 57, 2, 56, DateTimeKind.Utc).AddTicks(2192));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 34,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 9, 23, 57, 2, 56, DateTimeKind.Utc).AddTicks(2196));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 35,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 9, 23, 57, 2, 56, DateTimeKind.Utc).AddTicks(2197));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 36,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 9, 23, 57, 2, 56, DateTimeKind.Utc).AddTicks(2198));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 37,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 9, 23, 57, 2, 56, DateTimeKind.Utc).AddTicks(2199));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 38,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 9, 23, 57, 2, 56, DateTimeKind.Utc).AddTicks(2200));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 39,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 9, 23, 57, 2, 56, DateTimeKind.Utc).AddTicks(2201));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 40,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 9, 23, 57, 2, 56, DateTimeKind.Utc).AddTicks(2202));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 41,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 9, 23, 57, 2, 56, DateTimeKind.Utc).AddTicks(2203));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 42,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 9, 23, 57, 2, 56, DateTimeKind.Utc).AddTicks(2204));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 43,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 9, 23, 57, 2, 56, DateTimeKind.Utc).AddTicks(2205));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 44,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 9, 23, 57, 2, 56, DateTimeKind.Utc).AddTicks(2206));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 45,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 9, 23, 57, 2, 56, DateTimeKind.Utc).AddTicks(2207));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 46,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 9, 23, 57, 2, 56, DateTimeKind.Utc).AddTicks(2209));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 47,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 9, 23, 57, 2, 56, DateTimeKind.Utc).AddTicks(2210));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 48,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 9, 23, 57, 2, 56, DateTimeKind.Utc).AddTicks(2215));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 49,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 9, 23, 57, 2, 56, DateTimeKind.Utc).AddTicks(2216));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 50,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 9, 23, 57, 2, 56, DateTimeKind.Utc).AddTicks(2217));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 51,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 9, 23, 57, 2, 56, DateTimeKind.Utc).AddTicks(2221));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 52,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 9, 23, 57, 2, 56, DateTimeKind.Utc).AddTicks(2222));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 53,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 9, 23, 57, 2, 56, DateTimeKind.Utc).AddTicks(2223));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 54,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 9, 23, 57, 2, 56, DateTimeKind.Utc).AddTicks(2224));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 55,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 9, 23, 57, 2, 56, DateTimeKind.Utc).AddTicks(2225));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 56,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 9, 23, 57, 2, 56, DateTimeKind.Utc).AddTicks(2226));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 57,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 9, 23, 57, 2, 56, DateTimeKind.Utc).AddTicks(2227));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 58,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 9, 23, 57, 2, 56, DateTimeKind.Utc).AddTicks(2228));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 59,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 9, 23, 57, 2, 56, DateTimeKind.Utc).AddTicks(2229));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 60,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 9, 23, 57, 2, 56, DateTimeKind.Utc).AddTicks(2230));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 61,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 9, 23, 57, 2, 56, DateTimeKind.Utc).AddTicks(2231));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 62,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 9, 23, 57, 2, 56, DateTimeKind.Utc).AddTicks(2232));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 63,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 9, 23, 57, 2, 56, DateTimeKind.Utc).AddTicks(2233));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 64,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 9, 23, 57, 2, 56, DateTimeKind.Utc).AddTicks(2234));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 65,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 9, 23, 57, 2, 56, DateTimeKind.Utc).AddTicks(2235));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 66,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 9, 23, 57, 2, 56, DateTimeKind.Utc).AddTicks(2239));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 67,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 9, 23, 57, 2, 56, DateTimeKind.Utc).AddTicks(2240));

            migrationBuilder.UpdateData(
                table: "Governorates",
                keyColumn: "Id",
                keyValue: 1,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 9, 23, 57, 2, 56, DateTimeKind.Utc).AddTicks(1218));

            migrationBuilder.UpdateData(
                table: "Governorates",
                keyColumn: "Id",
                keyValue: 2,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 9, 23, 57, 2, 56, DateTimeKind.Utc).AddTicks(1222));

            migrationBuilder.UpdateData(
                table: "Governorates",
                keyColumn: "Id",
                keyValue: 3,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 9, 23, 57, 2, 56, DateTimeKind.Utc).AddTicks(1264));

            migrationBuilder.UpdateData(
                table: "Governorates",
                keyColumn: "Id",
                keyValue: 4,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 9, 23, 57, 2, 56, DateTimeKind.Utc).AddTicks(1265));

            migrationBuilder.UpdateData(
                table: "Governorates",
                keyColumn: "Id",
                keyValue: 5,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 9, 23, 57, 2, 56, DateTimeKind.Utc).AddTicks(1267));

            migrationBuilder.UpdateData(
                table: "Governorates",
                keyColumn: "Id",
                keyValue: 6,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 9, 23, 57, 2, 56, DateTimeKind.Utc).AddTicks(1269));

            migrationBuilder.UpdateData(
                table: "Governorates",
                keyColumn: "Id",
                keyValue: 7,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 9, 23, 57, 2, 56, DateTimeKind.Utc).AddTicks(1270));

            migrationBuilder.UpdateData(
                table: "Governorates",
                keyColumn: "Id",
                keyValue: 8,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 9, 23, 57, 2, 56, DateTimeKind.Utc).AddTicks(1271));

            migrationBuilder.UpdateData(
                table: "Governorates",
                keyColumn: "Id",
                keyValue: 9,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 9, 23, 57, 2, 56, DateTimeKind.Utc).AddTicks(1274));

            migrationBuilder.UpdateData(
                table: "Governorates",
                keyColumn: "Id",
                keyValue: 10,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 9, 23, 57, 2, 56, DateTimeKind.Utc).AddTicks(1275));

            migrationBuilder.UpdateData(
                table: "Governorates",
                keyColumn: "Id",
                keyValue: 11,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 9, 23, 57, 2, 56, DateTimeKind.Utc).AddTicks(1276));

            migrationBuilder.UpdateData(
                table: "Governorates",
                keyColumn: "Id",
                keyValue: 12,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 9, 23, 57, 2, 56, DateTimeKind.Utc).AddTicks(1277));

            migrationBuilder.UpdateData(
                table: "Governorates",
                keyColumn: "Id",
                keyValue: 13,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 9, 23, 57, 2, 56, DateTimeKind.Utc).AddTicks(1279));

            migrationBuilder.UpdateData(
                table: "Governorates",
                keyColumn: "Id",
                keyValue: 14,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 9, 23, 57, 2, 56, DateTimeKind.Utc).AddTicks(1280));

            migrationBuilder.UpdateData(
                table: "Governorates",
                keyColumn: "Id",
                keyValue: 15,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 9, 23, 57, 2, 56, DateTimeKind.Utc).AddTicks(1282));

            migrationBuilder.UpdateData(
                table: "Governorates",
                keyColumn: "Id",
                keyValue: 16,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 9, 23, 57, 2, 56, DateTimeKind.Utc).AddTicks(1283));

            migrationBuilder.UpdateData(
                table: "Governorates",
                keyColumn: "Id",
                keyValue: 17,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 9, 23, 57, 2, 56, DateTimeKind.Utc).AddTicks(1284));

            migrationBuilder.UpdateData(
                table: "Governorates",
                keyColumn: "Id",
                keyValue: 18,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 9, 23, 57, 2, 56, DateTimeKind.Utc).AddTicks(1285));

            migrationBuilder.UpdateData(
                table: "Governorates",
                keyColumn: "Id",
                keyValue: 19,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 9, 23, 57, 2, 56, DateTimeKind.Utc).AddTicks(1286));

            migrationBuilder.UpdateData(
                table: "Governorates",
                keyColumn: "Id",
                keyValue: 20,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 9, 23, 57, 2, 56, DateTimeKind.Utc).AddTicks(1287));

            migrationBuilder.UpdateData(
                table: "Governorates",
                keyColumn: "Id",
                keyValue: 21,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 9, 23, 57, 2, 56, DateTimeKind.Utc).AddTicks(1288));

            migrationBuilder.UpdateData(
                table: "Governorates",
                keyColumn: "Id",
                keyValue: 23,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 9, 23, 57, 2, 56, DateTimeKind.Utc).AddTicks(1289));

            migrationBuilder.UpdateData(
                table: "Governorates",
                keyColumn: "Id",
                keyValue: 24,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 9, 23, 57, 2, 56, DateTimeKind.Utc).AddTicks(1290));

            migrationBuilder.UpdateData(
                table: "Governorates",
                keyColumn: "Id",
                keyValue: 25,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 9, 23, 57, 2, 56, DateTimeKind.Utc).AddTicks(1291));

            migrationBuilder.UpdateData(
                table: "Governorates",
                keyColumn: "Id",
                keyValue: 26,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 9, 23, 57, 2, 56, DateTimeKind.Utc).AddTicks(1293));

            migrationBuilder.UpdateData(
                table: "Governorates",
                keyColumn: "Id",
                keyValue: 27,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 9, 23, 57, 2, 56, DateTimeKind.Utc).AddTicks(1294));
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.UpdateData(
                table: "Categories",
                keyColumn: "Id",
                keyValue: 1,
                columns: new[] { "CreatedAt", "IconUrl" },
                values: new object[] { new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2290), "/icons/food.png" });

            migrationBuilder.UpdateData(
                table: "Categories",
                keyColumn: "Id",
                keyValue: 2,
                columns: new[] { "CreatedAt", "IconUrl" },
                values: new object[] { new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2291), "/icons/fashion.png" });

            migrationBuilder.UpdateData(
                table: "Categories",
                keyColumn: "Id",
                keyValue: 3,
                columns: new[] { "CreatedAt", "IconUrl" },
                values: new object[] { new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2293), "/icons/electronics.png" });

            migrationBuilder.UpdateData(
                table: "Categories",
                keyColumn: "Id",
                keyValue: 4,
                columns: new[] { "CreatedAt", "IconUrl" },
                values: new object[] { new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2294), "/icons/travel.png" });

            migrationBuilder.UpdateData(
                table: "Categories",
                keyColumn: "Id",
                keyValue: 5,
                columns: new[] { "CreatedAt", "IconUrl" },
                values: new object[] { new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2294), "/icons/health.png" });

            migrationBuilder.UpdateData(
                table: "Categories",
                keyColumn: "Id",
                keyValue: 6,
                columns: new[] { "CreatedAt", "IconUrl" },
                values: new object[] { new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2295), "/icons/sports.png" });

            migrationBuilder.UpdateData(
                table: "Categories",
                keyColumn: "Id",
                keyValue: 7,
                columns: new[] { "CreatedAt", "IconUrl" },
                values: new object[] { new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2296), "/icons/home.png" });

            migrationBuilder.UpdateData(
                table: "Categories",
                keyColumn: "Id",
                keyValue: 8,
                columns: new[] { "CreatedAt", "IconUrl" },
                values: new object[] { new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2297), "/icons/services.png" });

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 1,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2162));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 2,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2164));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 3,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2165));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 4,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2166));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 5,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2167));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 6,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2168));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 7,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2168));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 8,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2169));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 9,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2170));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 10,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2171));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 11,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2174));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 12,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2175));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 13,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2175));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 14,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2176));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 15,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2177));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 16,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2178));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 17,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2179));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 18,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2181));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 19,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2182));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 20,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2182));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 21,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2183));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 22,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2184));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 23,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2185));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 24,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2186));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 25,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2186));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 26,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2187));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 27,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2188));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 28,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2189));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 29,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2189));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 30,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2190));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 31,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2191));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 32,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2192));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 33,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2192));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 34,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2193));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 35,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2194));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 36,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2195));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 37,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2195));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 38,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2196));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 39,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2197));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 40,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2198));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 41,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2198));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 42,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2199));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 43,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2201));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 44,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2202));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 45,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2202));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 46,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2203));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 47,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2204));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 48,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2205));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 49,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2206));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 50,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2206));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 51,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2207));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 52,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2214));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 53,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2215));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 54,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2216));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 55,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2217));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 56,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2218));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 57,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2218));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 58,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2219));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 59,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2220));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 60,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2221));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 61,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2221));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 62,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2222));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 63,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2223));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 64,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2224));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 65,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2224));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 66,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2225));

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: 67,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(2226));

            migrationBuilder.UpdateData(
                table: "Governorates",
                keyColumn: "Id",
                keyValue: 1,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(1967));

            migrationBuilder.UpdateData(
                table: "Governorates",
                keyColumn: "Id",
                keyValue: 2,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(1970));

            migrationBuilder.UpdateData(
                table: "Governorates",
                keyColumn: "Id",
                keyValue: 3,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(1972));

            migrationBuilder.UpdateData(
                table: "Governorates",
                keyColumn: "Id",
                keyValue: 4,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(1972));

            migrationBuilder.UpdateData(
                table: "Governorates",
                keyColumn: "Id",
                keyValue: 5,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(1973));

            migrationBuilder.UpdateData(
                table: "Governorates",
                keyColumn: "Id",
                keyValue: 6,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(1974));

            migrationBuilder.UpdateData(
                table: "Governorates",
                keyColumn: "Id",
                keyValue: 7,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(1975));

            migrationBuilder.UpdateData(
                table: "Governorates",
                keyColumn: "Id",
                keyValue: 8,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(1977));

            migrationBuilder.UpdateData(
                table: "Governorates",
                keyColumn: "Id",
                keyValue: 9,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(1978));

            migrationBuilder.UpdateData(
                table: "Governorates",
                keyColumn: "Id",
                keyValue: 10,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(1979));

            migrationBuilder.UpdateData(
                table: "Governorates",
                keyColumn: "Id",
                keyValue: 11,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(1980));

            migrationBuilder.UpdateData(
                table: "Governorates",
                keyColumn: "Id",
                keyValue: 12,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(1981));

            migrationBuilder.UpdateData(
                table: "Governorates",
                keyColumn: "Id",
                keyValue: 13,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(1982));

            migrationBuilder.UpdateData(
                table: "Governorates",
                keyColumn: "Id",
                keyValue: 14,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(1982));

            migrationBuilder.UpdateData(
                table: "Governorates",
                keyColumn: "Id",
                keyValue: 15,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(1983));

            migrationBuilder.UpdateData(
                table: "Governorates",
                keyColumn: "Id",
                keyValue: 16,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(1984));

            migrationBuilder.UpdateData(
                table: "Governorates",
                keyColumn: "Id",
                keyValue: 17,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(1985));

            migrationBuilder.UpdateData(
                table: "Governorates",
                keyColumn: "Id",
                keyValue: 18,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(1986));

            migrationBuilder.UpdateData(
                table: "Governorates",
                keyColumn: "Id",
                keyValue: 19,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(1986));

            migrationBuilder.UpdateData(
                table: "Governorates",
                keyColumn: "Id",
                keyValue: 20,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(1987));

            migrationBuilder.UpdateData(
                table: "Governorates",
                keyColumn: "Id",
                keyValue: 21,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(1988));

            migrationBuilder.UpdateData(
                table: "Governorates",
                keyColumn: "Id",
                keyValue: 23,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(1988));

            migrationBuilder.UpdateData(
                table: "Governorates",
                keyColumn: "Id",
                keyValue: 24,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(1989));

            migrationBuilder.UpdateData(
                table: "Governorates",
                keyColumn: "Id",
                keyValue: 25,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(1990));

            migrationBuilder.UpdateData(
                table: "Governorates",
                keyColumn: "Id",
                keyValue: 26,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(1991));

            migrationBuilder.UpdateData(
                table: "Governorates",
                keyColumn: "Id",
                keyValue: 27,
                column: "CreatedAt",
                value: new DateTime(2025, 12, 8, 1, 54, 24, 140, DateTimeKind.Utc).AddTicks(1992));
        }
    }
}
