using System.ComponentModel;

namespace OrderService.Domain
{
    public class Audit: IAudit
    {
        public DateTime DateCreated { get; set; } = DateTime.UtcNow;
        public DateTime DateModified { get; set; } = DateTime.UtcNow;

        [DefaultValue(false)]
        public bool IsDeleted { get; set; }
    }
}
