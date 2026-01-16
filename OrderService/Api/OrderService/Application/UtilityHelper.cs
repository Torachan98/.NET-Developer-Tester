using System.Runtime.Serialization;
using System.Text.Json;

namespace OrderService.Application
{
    public static class UtilityHelper
    {
        public static void MapTo<TSource, TDestination>(TSource source, TDestination destination)
        {
            if (source == null || destination == null) return;

            foreach (var sourceProp in typeof(TSource).GetProperties())
            {
                var destProp = typeof(TDestination).GetProperty(sourceProp.Name);
                if (destProp != null && destProp.CanWrite)
                {
                    destProp.SetValue(destination, sourceProp.GetValue(source));
                }
            }
        }
    }
}
