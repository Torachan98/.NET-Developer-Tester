using IdentityCore.Attributes;
using IdentityCore.EFs.Entities;
using IdentityCore.EFs.Requests;
using System.ComponentModel;
using System.Runtime.Serialization;

namespace IdentityCore.EFs.DTOs
{
    public class UserDTO
    {
        [IgnoreDataMember]
        public int UserId { get; set; }
        public string? AvatarUrl { get; set; } 
        public string? UserName { get; set; } 
        public string? FullName { get; set; } 
        public string? Email { get; set; }

        [IgnoreDataMember]
        public string? Password { get; set; } 
        public string? Phone { get; set; } 
        public string? PhoneCode { get; set; } 
        public string? Region { get; set; } 
        public Guid GUID { get; set; }
        public DateTime DateCreated { get; set; }
        public DateTime DateModified { get; set; }

        public string? FirstName { get; set; }

        public string? MiddleName { get; set; }

        public string? LastName { get; set; }

        public bool? IsRequiredChangePassword { get; set; }

        public bool IsPasswordExpired { get; set; }

        [IgnoreDataMember]
        public bool IsDeleted { get; set; }   
        
        public bool? IsLogin { get; set; }

        public bool? IsActive { get; set; }

        [IgnoreDataMember]
        public string? OTPCode {get;set;} 

        public int? AttemptLogin { get; set; }

        public DateTime? Locked { get; set; }

        public DateTime? LastLogin { get; set; }

        public DateTime? ExpirationDate { get; set; }

        [IgnoreDataMember]
        public DateTime? OTPLifeTime { get; set; }

        [IgnoreDataMember]
        public string? RefreshToken { get; set; }

        public int? Step { get; set; }

        public List<string> Permissions { get; set; } = new List<string>();
        public List<string> Services { get; set; } = new List<string>();
        public List<RoleResponse> Roles { get; set; } = new List<RoleResponse>();
    }

    public class UserFetchRequest: FetchParams
    {
        public List<string> Regions { get; set; } = new List<string>();
    }

    public class CreateOrUpdateUserRequest
    {
        [AllowNotValidate]
        public Guid? GUID { get; set; }
        public string? Password { get; set; }
        public string? Email { get; set; }

        [AllowNotValidate]
        public string? AvatarUrl { get; set; }
        public string? UserName { get; set; }
        public string? FirstName { get; set; }
        public string? MiddleName { get; set; }
        public string? LastName { get; set; }
        public string? Phone { get; set; }
        public string? PhoneCode { get; set; }
        public string? Region { get; set; }        
        public bool IsRequiredChangePassword { get; set; }
        public bool IsPasswordExpired { get; set; }
        public DateTime? ExpirationDate { get; set; }

        [AllowNotValidate]
        public DateTime? Locked { get; set; }
        public int? AttemptLogin { get; set; }

        public bool IsResentEmail { get; set; }
        public List<string> Permissions {get;set;}
        public List<string> Services {get;set;}
        public List<RoleResponse> Roles { get; set; }
    }

    public class UserRequest
    {
        public string? AvatarUrl { get; set; }
        public string? UserName { get; set; }
        public string? FullName { get; set; }
        public string? Phone { get; set; }
        public string? PhoneCode { get; set; }
        public string? Region { get; set; }

        [AllowNotValidate]
        [DefaultValue(false)]
        public bool ChangedPasswordFirstTime { get; set; }

        [AllowNotValidate]
        public string? RefreshToken { get; set; }

        [IgnoreDataMember]
        [AllowNotValidate]
        public bool? IsLogin { get; set; }
    }
}
