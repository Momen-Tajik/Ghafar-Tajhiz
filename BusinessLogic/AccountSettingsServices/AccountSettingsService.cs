
using DataAccess.Models;
using Microsoft.AspNetCore.Identity;

namespace BusinessLogic.AccountSettingsServices
{
    public class AccountSettingsService
    {
        private readonly UserManager<User> _userManager;

        public AccountSettingsService(UserManager<User> userManager)
        {
            _userManager = userManager;
        }

        public async Task<User?> GetUserAsync(int userId)
        {
            return await _userManager.FindByIdAsync(
                userId.ToString());
        }

        public async Task<IdentityResult> UpdateProfileAsync(
            int userId,
            string fullName,
            string defaultAddress)
        {
            var user = await GetUserAsync(userId);

            if (user == null)
                return IdentityResult.Failed(
                    new IdentityError { Description = "کاربر پیدا نشد." });

            user.FullName = fullName.Trim();
            user.DefaultAddress = defaultAddress.Trim();

            return await _userManager.UpdateAsync(user);
        }

        public async Task<IdentityResult> ChangePasswordAsync(
            int userId,
            string currentPassword,
            string newPassword)
        {
            var user = await GetUserAsync(userId);

            if (user == null)
                return IdentityResult.Failed(
                    new IdentityError { Description = "کاربر پیدا نشد." });

            return await _userManager.ChangePasswordAsync(
                user,
                currentPassword,
                newPassword);
        }

        public async Task<IdentityResult> UpdateMobileAsync(
            int userId,
            string mobile)
        {
            var user = await GetUserAsync(userId);

            if (user == null)
                return IdentityResult.Failed(
                    new IdentityError { Description = "کاربر پیدا نشد." });

            mobile = mobile.Trim();

            var existingUser = await _userManager.FindByNameAsync(mobile);

            if (existingUser != null && existingUser.Id != userId)
            {
                return IdentityResult.Failed(
                    new IdentityError
                    {
                        Description = "این شماره موبایل قبلاً ثبت شده است."
                    });
            }

            // شماره موبایل در این پروژه همان UserName است.
            user.PhoneNumber = mobile;

            var phoneResult = await _userManager.SetUserNameAsync(
                user,
                mobile);

            if (!phoneResult.Succeeded)
                return phoneResult;

            user.PhoneNumberConfirmed = false;

            return await _userManager.UpdateAsync(user);
        }
    }
}
