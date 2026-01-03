using System.Linq.Expressions;

namespace DealHub.Application.Extensions
{
    public static class PredicateExtensions
    {
        public static Expression<Func<T, bool>> And<T>(
            this Expression<Func<T, bool>> expr1,
            Expression<Func<T, bool>> expr2)
        {
            var parameter = Expression.Parameter(typeof(T));
            var invokedExpr = Expression.Invoke(expr2, parameter);
            var andExpr = Expression.AndAlso(expr1.Body, invokedExpr);
            return Expression.Lambda<Func<T, bool>>(andExpr, parameter);
        }

        public static Expression<Func<T, bool>> Or<T>(
            this Expression<Func<T, bool>> expr1,
            Expression<Func<T, bool>> expr2)
        {
            var parameter = Expression.Parameter(typeof(T));
            var invokedExpr = Expression.Invoke(expr2, parameter);
            var orExpr = Expression.OrElse(expr1.Body, invokedExpr);
            return Expression.Lambda<Func<T, bool>>(orExpr, parameter);
        }
    }
}
